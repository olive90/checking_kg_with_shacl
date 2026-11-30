import { useMemo } from 'react'
import { buildTree } from '../utils/buildTree'

const MAX_SHOWN = 500

export default function ViolationTree({ violations = [], onSelect }) {
  const shown = useMemo(() => violations.slice(0, MAX_SHOWN), [violations])
  const tree = useMemo(() => buildTree(shown), [shown])

  return (
    <div className="tree">
      {violations.length > MAX_SHOWN && (
        <p>Showing the first {MAX_SHOWN} of {violations.length} results. Export the JSON for the full list.</p>
      )}
      {Object.entries(tree).map(([shape, nodes]) => (
        <details key={shape} open>
          <summary>🔷 {shape}</summary>
          {Object.entries(nodes).map(([node, vs]) => (
            <details key={node}>
              <summary onClick={() => onSelect(vs[0])}>
                📍 {node} ({vs.length})
              </summary>
              <ul>
                {vs.map((v, i) => (
                  <li key={i} className={v.severity} onClick={() => onSelect(v)}>
                    <b>{v.component}</b> on <code>{v.path || '(node)'}</code>: {v.message}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </details>
      ))}
    </div>
  )

  // console.log('report keys', Object.keys(report), report.results?.[0])
}