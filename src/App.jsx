import { useEffect, useRef, useState } from 'react'
import { EditorView } from '@codemirror/view'
import Header from './components/Header'
import TurtleEditor from './components/TurtleEditor'
import ResultsPanel from './components/ResultsPanel'
import { useValidator } from './hooks/useValidator'
import { useDebounce } from './hooks/useDebounce'
import { decodeState, encodeState } from './utils/share'
import { findNodeRange } from './utils/findNodeRange'
import { buildReport } from './utils/buildReport'
import { examples, kgShapes } from './examples'

// Plain constants live OUTSIDE the component. No hooks here.
const BIG_FILE_BYTES = 500_000
const PREVIEW_LINES = 50
const SHARE_LIMIT_CHARS = 20_000
const first = Object.values(examples)[0]

export default function App() {
  // All hooks live INSIDE the component.
  const initial = decodeState() ?? first
  const [shapes, setShapes] = useState(initial.shapes)
  const [data, setData] = useState(initial.data)
  const [dataExt, setDataExt] = useState('ttl')
  const [dataFileName, setDataFileName] = useState('pasted-data.ttl')
  const [bigData, setBigData] = useState(null)
  const [rdfs, setRdfs] = useState(true)
  const [live, setLive] = useState(false)
  const dataView = useRef(null)

  const { status, result, error, validate } = useValidator()
  const dShapes = useDebounce(shapes)
  const dData = useDebounce(data)

  const effectiveData = bigData ? bigData.text : data
  const report = buildReport(result, dataFileName)

  // Live mode (disabled for big files)
  useEffect(() => {
    if (live && !bigData) validate(dShapes, dData, dataExt, rdfs ? 'rdfs' : 'none')
  }, [live, bigData, dShapes, dData, dataExt, rdfs, validate])

  const loadExample = (name) => {
    setShapes(examples[name].shapes)
    setData(examples[name].data)
    setBigData(null)
    setDataExt('ttl')
    setDataFileName('pasted-data.ttl')
  }

  const loadKgShapes = () => setShapes(kgShapes)

  const upload = async (e, target) => {
    const file = e.target.files[0]
    if (!file) return
    const text = await file.text()

    if (target === 'shapes') {
      setShapes(text)
      e.target.value = ''
      return
    }

    setDataExt(file.name.split('.').pop().toLowerCase())
    setDataFileName(file.name)

    if (file.size > BIG_FILE_BYTES) {
      const lines = text.split('\n')
      setBigData({ text, size: file.size, lines: lines.length })
      setData(
        `# ${file.name}: ${(file.size / 1024).toFixed(0)} KB, ${lines.length} lines\n` +
        `# Preview only (first ${PREVIEW_LINES} lines). The full file is used for validation.\n` +
        lines.slice(0, PREVIEW_LINES).join('\n')
      )
    } else {
      setBigData(null)
      setData(text)
    }
    e.target.value = ''
  }

  const share = async () => {
    if (shapes.length + effectiveData.length > SHARE_LIMIT_CHARS) {
      alert('Data is too large for a share link. Export the report instead.')
      return
    }
    window.location.hash = encodeState(shapes, effectiveData)
    await navigator.clipboard.writeText(window.location.href)
    alert('Link copied!')
  }

  const exportJson = () => {
    if (!report) return
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${dataFileName.replace(/\.[^.]+$/, '')}_report.json`
    a.click()
  }

  // Clicking a violation scrolls to its node in the data editor
  const selectViolation = (v) => {
    const view = dataView.current
    if (!view) return
    const r = findNodeRange(view.state.doc.toString(), v.focusNode)
    if (!r) return
    view.dispatch({
      selection: { anchor: r.from, head: r.to },
      effects: EditorView.scrollIntoView(r.from, { y: 'center' })
    })
    view.focus()
  }

  return (
    <div className="app">
      <Header
        onLoadExample={loadExample}
        onLoadKgShapes={loadKgShapes}
        onValidate={() => {
          console.log('1. clicked', shapes.length, effectiveData.length, dataExt)
          validate(shapes, effectiveData, dataExt, rdfs ? 'rdfs' : 'none')
        }}
        onShare={share}
        onExport={exportJson}
        onUpload={upload}
        live={live}
        setLive={setLive}
        rdfs={rdfs}
        setRdfs={setRdfs}
      />
      <main>
        <section className="editors">
          <TurtleEditor label="shapes.ttl" value={shapes} onChange={setShapes} readOnly/>
          <div className="editor-wrap">
            {bigData && (
              <div className="big-banner">
                Large file in memory: {(bigData.size).toFixed(0)} KB, {bigData.lines} lines.
                <button onClick={() => { setBigData(null); setData('') }}>Clear</button>
              </div>
            )}
            <TurtleEditor
              label={`data (${dataFileName})`}
              value={data}
              onChange={(v) => { setData(v); setDataExt('ttl') }}
              // readOnly={!!bigData}
              readOnly
              violations={bigData ? [] : result?.violations}
              onReady={(view) => (dataView.current = view)}
            />
          </div>
        </section>
        <ResultsPanel
          status={status}
          result={result}
          report={report}
          error={error}
          onSelect={selectViolation}
        />
      </main>
    </div>
  )
}












//old code

// import { useEffect, useRef, useState } from 'react'
// import { EditorView } from '@codemirror/view'
// import Header from './components/Header'
// import TurtleEditor from './components/TurtleEditor'
// import ResultsPanel from './components/ResultsPanel'
// import { useValidator } from './hooks/useValidator'
// import { useDebounce } from './hooks/useDebounce'
// import { decodeState, encodeState } from './utils/share'
// import { findNodeRange } from './utils/findNodeRange'
// import { examples } from './examples'

// const [dataExt, setDataExt] = useState('ttl')
// const [dataFileName, setDataFileName] = useState('pasted-data.ttl')
// const [bigData, setBigData] = useState(null)   // { text, size, lines } or null
// const effectiveData = bigData ? bigData.text : data

// const BIG_FILE_BYTES = 500_000   // above this, don't load the file into the editor
// const PREVIEW_LINES = 50
// const SHARE_LIMIT_CHARS = 20_000 // URL hash cannot hold much more than this

// const first = Object.values(examples)[0]

// export default function App() {
//   const initial = decodeState() ?? first
//   const [shapes, setShapes] = useState(initial.shapes)
//   const [data, setData] = useState(initial.data)
//   const [dataExt, setDataExt] = useState('ttl')
//   const [dataFileName, setDataFileName] = useState('pasted-data.ttl')
//   const [bigData, setBigData] = useState(null)
//   const [rdfs, setRdfs] = useState(true)
//   const [live, setLive] = useState(false)
//   const dataView = useRef(null)

//   const { status, result, error, validate } = useValidator()
//   const dShapes = useDebounce(shapes)
//   const dData = useDebounce(data)

//   // Live mode: re-validate after typing stops
//   useEffect(() => {
//     if (live && !bigData) validate(dShapes, dData, dataExt)
//   }, [live, bigData, dShapes, dData, dataExt, validate])

//   const loadExample = (name) => {
//     setShapes(examples[name].shapes)
//     setData(examples[name].data)
//   }

//   const share = async () => {
//     if (shapes.length + effectiveData.length > SHARE_LIMIT_CHARS) {
//       alert('Data is too large for a share link. Export the report instead.')
//       return
//     }
//     window.location.hash = encodeState(shapes, data)
//     await navigator.clipboard.writeText(window.location.href)
//     alert('Link copied!')
//   }

//   const exportJson = () => {
//     const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
//     const a = document.createElement('a')
//     a.href = URL.createObjectURL(blob)
//     a.download = 'validation-report.json'
//     a.click()
//   }

//   // const upload = async (e) => {
//   //   const file = e.target.files[0]
//   //   if (file) setData(await file.text())
//   // }

//   const upload = async (e, target) => {
//   const file = e.target.files[0]
//   if (!file) return
//   const text = await file.text()

//   if (target === 'shapes') {
//     setShapes(text)
//     e.target.value = ''
//     return
//   }

//   setDataExt(file.name.split('.').pop().toLowerCase())
//   setDataFileName(file.name)

//   if (file.size > BIG_FILE_BYTES) {
//     const lines = text.split('\n')
//     setBigData({ text, size: file.size, lines: lines.length })
//     setData(
//       `# ${file.name}: ${(file.size / 1024).toFixed(0)} KB, ${lines.length} lines\n` +
//       `# Preview only (first ${PREVIEW_LINES} lines). The full file is used for validation.\n` +
//       lines.slice(0, PREVIEW_LINES).join('\n')
//     )
//   } else {
//     setBigData(null)
//     setData(text)
//   }
//   e.target.value = ''
// }

//   // Clicking a violation scrolls to its node in the data editor
//   const selectViolation = (v) => {
//     const view = dataView.current
//     if (!view) return
//     const r = findNodeRange(view.state.doc.toString(), v.focusNode)
//     if (!r) return
//     view.dispatch({
//       selection: { anchor: r.from, head: r.to },
//       effects: EditorView.scrollIntoView(r.from, { y: 'center' })
//     })
//     view.focus()
//   }

//   return (
//     <div className="app">
//       <Header
//         onLoadExample={loadExample}
//         onValidate={() => validate(shapes, effectiveData, dataExt, rdfs ? 'rdfs' : 'none')}
//         onShare={share}
//         onExport={exportJson}
//         onUpload={upload}
//         live={live}
//         setLive={setLive}
//       />
//       <main>
//         <section className="editors">
//           <TurtleEditor label="shapes.ttl" value={shapes} onChange={setShapes} />
//           {bigData && (
//             <div className="big-banner">
//               Large file in memory: {(bigData.size / 1024).toFixed(0)} KB, {bigData.lines} lines.
//               <button onClick={() => { setBigData(null); setData('') }}>Clear</button>
//             </div>
//           )}
//           <TurtleEditor
//             label="data.ttl"
//             value={data}
//             onChange={setData}
//             // violations={result?.violations}
//             readOnly={!!bigData}
//             violations={bigData ? [] : result?.violations}
//             onReady={(view) => (dataView.current = view)}
//           />
//         </section>
//         <ResultsPanel status={status} result={result} error={error} onSelect={selectViolation} />
//       </main>
//     </div>
//   )
// }