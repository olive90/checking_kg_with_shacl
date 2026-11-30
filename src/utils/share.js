import LZString from 'lz-string'

export const encodeState = (shapes, data) =>
  LZString.compressToEncodedURIComponent(JSON.stringify({ shapes, data }))

export function decodeState() {
  try {
    const hash = window.location.hash.slice(1)
    return hash ? JSON.parse(LZString.decompressFromEncodedURIComponent(hash)) : null
  } catch {
    return null
  }
}