import './shim.js'                       // must stay the first import
import * as N3 from 'n3'
import rdf from '@zazuko/env'            // keep the import you use now
import SHACLValidator from 'rdf-validate-shacl'

const SH = 'http://www.w3.org/ns/shacl#'
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
const SUBCLASS = 'http://www.w3.org/2000/01/rdf-schema#subClassOf'
const FORMATS = { ttl: 'Turtle', nt: 'N-Triples', n3: 'N3', trig: 'TriG', nq: 'N-Quads' }

// Declared before any function uses it
const ParserClass = N3.Parser ?? N3.default?.Parser

const short = (t) => (t ? t.value.split(/[#/]/).pop() : '')
const sec = (a, b) => Number(((b - a) / 1000).toFixed(6))
const toArray = (x) => (Array.isArray(x) ? x : x ? [x] : [])

function parse(text, label, ext = 'ttl') {
  try {
    return rdf.dataset(new ParserClass({ format: FORMATS[ext] ?? 'Turtle' }).parse(text))
  } catch (e) {
    throw new Error(`${label}: ${e.message}`)
  }
}

// Minimal RDFS: if x a C and C rdfs:subClassOf D (transitively), add x a D.
function applyRdfsSubclass(shapesDs, dataDs) {
  const parents = new Map()
  for (const ds of [shapesDs, dataDs]) {
    for (const q of ds) {
      if (q.predicate.value !== SUBCLASS) continue
      if (!parents.has(q.subject.value)) parents.set(q.subject.value, new Set())
      parents.get(q.subject.value).add(q.object.value)
    }
  }
  const ancestors = (c, seen = new Set()) => {
    for (const p of parents.get(c) ?? []) {
      if (!seen.has(p)) { seen.add(p); ancestors(p, seen) }
    }
    return seen
  }
  const typeNode = rdf.namedNode(RDF_TYPE)
  let added = 0
  for (const q of [...dataDs]) {
    if (q.predicate.value !== RDF_TYPE) continue
    for (const anc of ancestors(q.object.value)) {
      dataDs.add(rdf.quad(q.subject, typeNode, rdf.namedNode(anc)))
      added++
    }
  }
  return added
}

function extract(report) {
  const results = toArray(report.results)
  if (results.length) {
    return results.map((r) => ({
      focusNode: r.focusNode?.value ?? '',
      path: r.path?.value ?? '',
      message: toArray(r.message).map((m) => m?.value ?? String(m)).join('; '),
      severityIri: r.severity?.value ?? SH + 'Violation',
      componentIri: r.sourceConstraintComponent?.value ?? '',
      shape: r.sourceShape?.value ?? ''
    }))
  }
  // Fallback: read results from the report graph
  const quads = [...(report.dataset ?? [])]
  const get = (s, p) =>
    quads.find((q) => q.subject.equals(s) && q.predicate.value === SH + p)?.object
  return quads
    .filter((q) => q.predicate.value === RDF_TYPE && q.object.value === SH + 'ValidationResult')
    .map((q) => q.subject)
    .map((s) => ({
      focusNode: get(s, 'focusNode')?.value ?? '',
      path: get(s, 'resultPath')?.value ?? '',
      message: get(s, 'resultMessage')?.value ?? '',
      severityIri: get(s, 'resultSeverity')?.value ?? SH + 'Violation',
      componentIri: get(s, 'sourceConstraintComponent')?.value ?? '',
      shape: get(s, 'sourceShape')?.value ?? ''
    }))
}

self.onmessage = async ({ data: { shapes, data, dataExt, inference } }) => {
  try {
    const t0 = performance.now()
    const shapesDs = parse(shapes, 'Shapes', 'ttl')
    const dataDs = parse(data, 'Data', dataExt)
    const inputTriples = dataDs.size
    const t1 = performance.now()                       // end of load

    const inferred = inference === 'rdfs' ? applyRdfsSubclass(shapesDs, dataDs) : 0
    const validator = new SHACLValidator(shapesDs)
    const report = await validator.validate(dataDs)
    const t2 = performance.now()                       // end of validate

    const violations = extract(report).map((v) => ({
      ...v,
      severity: short({ value: v.severityIri }) || 'Violation',
      component: short({ value: v.componentIri }),
      message: v.message || 'Constraint violated'
    }))
    const t3 = performance.now()                       // end of report extract

    self.postMessage({
      ok: true,
      inputTriples,
      inferredTriples: inferred,
      inference: inference === 'rdfs' ? 'rdfs' : 'none',
      conforms: report.conforms ?? violations.length === 0,
      violations,
      timing: {
        load: sec(t0, t1),
        validate: sec(t1, t2),
        report_extract: sec(t2, t3),
        total_run: sec(t0, t3)
      }
    })
  } catch (e) {
    self.postMessage({ ok: false, error: e.message })
  }
}


// import './shim.js' 
// import * as N3 from 'n3'
// // import rdf from 'rdf-ext'
// import rdf from '@zazuko/env'
// import SHACLValidator from 'rdf-validate-shacl'

// console.log('n3 exports:', Object.keys(N3))
// console.log('Parser is', typeof ParserClass, 'parse is', typeof ParserClass?.prototype?.parse)

// const short = (t) => (t ? t.value.split(/[#/]/).pop() : '')
// const ParserClass = N3.Parser ?? N3.default?.Parser
// const FORMATS = { ttl: 'Turtle', nt: 'N-Triples', n3: 'N3', trig: 'TriG', nq: 'N-Quads' }

// function parse(text, label, ext = 'ttl') {
//   try {
//     const parser = new ParserClass({ format: FORMATS[ext] ?? 'Turtle' }.parse(text))
//     const quads = parser.parse(text)
//     return rdf.dataset(parser.parse(quads))
//   } catch (e) {
//     throw new Error(`${label}: ${e.message}`)
//   }
// }

// self.onmessage = async ({ data: { shapes, data, dataExt, inference } }) => {
//   console.log('3. worker received')
//   const t0 = performance.now()
//   try {
//     const shapesDs = parse(shapes, 'Shapes', 'ttl')
//     const dataDs = parse(data, 'Data', dataExt)
//     const validator = new SHACLValidator(shapesDs, { factory: rdf })
//     const report = await validator.validate(dataDs)

//     console.log('dataExt received:', dataExt)

//     // console.log('is promise?', typeof report?.then)
//     // console.log('keys', Object.keys(report ?? {}))
//     // console.log('proto', Object.getOwnPropertyNames(Object.getPrototypeOf(report) ?? {}))
//     // console.log('dataset size', report?.dataset?.size)

//     const toArray = (x) => (Array.isArray(x) ? x : x ? [x] : [])

//     const violations = toArray(report.results).map((r) => ({
//       focusNode: r.focusNode?.value ?? '',
//       path: r.path?.value ?? '',
//       message:
//         toArray(r.message).map((m) => m?.value ?? String(m)).join('; ') ||
//         'Constraint violated',
//       severity: short(r.severity) || 'Violation',
//       component: short(r.sourceConstraintComponent),
//       shape: r.sourceShape?.value ?? ''
//     }))

//     self.postMessage({
//       ok: true,
//       ms: Math.round(performance.now() - t0),
//       conforms: report.conforms,
//       violations: violations
//     })
//   } catch (e) {
//     self.postMessage({ ok: false, error: e.message })
//   }

//   // console.log('shapes triples', shapesDs.size, 'data triples', dataDs.size)
//   // console.log('conforms', report.conforms)
//   // console.log('report keys', Object.keys(report))
//   // console.log('results', report.results?.length, report.results?.[0])
//   // console.log('report graph triples', report.dataset?.size)

//   console.log('dataExt received:', dataExt)
// }