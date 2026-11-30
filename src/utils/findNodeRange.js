// Finds the first occurrence of a focus node in Turtle text.
// Tries <full-iri>, then prefixed form ":Alice" / "ex:Alice" by local name.
export function findNodeRange(text, iri) {
  const local = iri.split(/[#/]/).pop()
  const candidates = [`<${iri}>`, new RegExp(`\\b[\\w-]*:${local}\\b`)]

  for (const c of candidates) {
    if (typeof c === 'string') {
      const i = text.indexOf(c)
      if (i >= 0) return { from: i, to: i + c.length }
    } else {
      const m = c.exec(text)
      if (m) return { from: m.index, to: m.index + m[0].length }
    }
  }
  return null
}