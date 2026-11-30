import ViolationTree from './ViolationTree'

export default function ResultsPanel({ status, result, report, error, onSelect }) {
  if (status === 'running') return <div className="results">⏳ Validating…</div>
  if (status === 'error') return <div className="results error">❌ {error}</div>
  if (!result) return <div className="results">Press “Validate” to start.</div>

  const violations = result.violations ?? []

  return (
    <div className="results">
      <h3>
        {result.conforms
          ? '✅ Conforms'
          : violations.length
            ? `❌ ${violations.length} result(s)`
            : '⚠️ Not conforming, but no details returned'}
      </h3>
      <small>
        {result.inputTriples} triples
        {result.timing ? ` · load ${result.timing.load}s · validate ${result.timing.validate}s · total ${result.timing.total_run}s` : ''}
      </small>
      <ViolationTree violations={violations} onSelect={onSelect} />
      <details>
        <summary>Report JSON</summary>
        <pre>{JSON.stringify(report, null, 2)}</pre>
      </details>
    </div>
  )
}


//old code

// import ViolationTree from './ViolationTree'

// export default function ResultsPanel({ status, result, error, onSelect }) {
//   if (status === 'running') return <div className="results">⏳ Validating…</div>
//   if (status === 'error') return <div className="results error">❌ {error}</div>
//   if (!result) return <div className="results">Press “Validate” to start.</div>

//   const violations = result.violations ?? []

//   console.log('panel', status, result, error)

//   return (
//     <div className="results">
//       <h3>{result.conforms
//             ? '✅ Conforms'
//             : violations.length
//               ? `❌ ${violations.length} result(s)`
//               : '⚠️ Not conforming, but no details returned'}
//       </h3>
//       <small>Validated in {result.ms} ms</small>
//       <ViolationTree violations={violations} onSelect={onSelect} />
//       <details>
//         <summary>Raw JSON</summary>
//         <pre>{JSON.stringify(result, null, 2)}</pre>
//       </details>
//     </div>
//   )
// }

// <pre>{JSON.stringify(report, null, 2)}</pre>