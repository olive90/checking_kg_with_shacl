import { useCallback, useEffect, useRef, useState } from 'react'

export function useValidator() {
  const workerRef = useRef(null)
  const [state, setState] = useState({ status: 'idle', result: null, error: null })

  useEffect(() => {
    const worker = new Worker(
      new URL('../workers/validator.worker.js', import.meta.url),
      { type: 'module' }
    )
    workerRef.current = worker

    worker.onmessage = ({ data }) =>
      setState(data.ok
        ? { status: 'done', result: data, error: null }
        : { status: 'error', result: null, error: data.error })

    worker.onerror = (e) => {
      console.error('Worker error:', e)
      setState({ status: 'error', result: null, error: e.message || 'Worker failed to load (see console)' })
    }

    worker.onmessageerror = (e) => console.error('Message error:', e)

    return () => worker.terminate()
  }, [])

  const validate = useCallback((shapes, data, dataExt = 'ttl', inference = 'rdfs') => {
    console.log('validate called')
    if (!workerRef.current) return
    setState((s) => ({ ...s, status: 'running' }))
    workerRef.current.postMessage({ shapes, data, dataExt, inference })
  }, [])

  return { ...state, validate }
}


// import { useCallback, useEffect, useRef, useState } from 'react'

// export function useValidator() {
//   const workerRef = useRef(null)
//   const [state, setState] = useState({ status: 'idle', result: null, error: null })

//   useEffect(() => {
//     workerRef.current = new Worker(
//       new URL('../workers/validator.worker.js', import.meta.url),
//       { type: 'module' }
//     )
//     workerRef.current.onmessage = ({ data }) =>
//       setState(data.ok
//         ? { status: 'done', result: data, error: null }
//         : { status: 'error', result: null, error: data.error })
//     return () => workerRef.current.terminate()
//   }, [])

//   const validate = useCallback((shapes, data, dataExt = 'ttl', inference = 'rdfs') => {
//     console.log('2. validate called')
//     setState((s) => ({ ...s, status: 'running' }))
//     workerRef.current.postMessage({ shapes, data, dataExt, inference })
//   }, [])

//   return { ...state, validate }
// }