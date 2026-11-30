import { Parser } from 'n3'
import rdf from '@zazuko/env'

const FORMATS = { ttl: 'Turtle', nt: 'N-Triples', n3: 'N3', trig: 'TriG', nq: 'N-Quads' }

export function parseRdf(text, label, ext = 'ttl') {
  try {
    const parser = new Parser({ format: FORMATS[ext] ?? 'Turtle' })
    return rdf.dataset(parser.parse(text))
  } catch (e) {
    throw new Error(`${label}: ${e.message}`)
  }
}