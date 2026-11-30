import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { linter } from '@codemirror/lint'
import { findNodeRange } from '../utils/findNodeRange'
import { EditorView } from '@codemirror/view'

export default function TurtleEditor({ value, onChange, violations = [], onReady, label, readOnly = false }) {
  const extensions = useMemo(() => {
    if (!violations.length) return []
    const base = [EditorView.lineWrapping]
    if (!violations.length) return base
    return [
      ...base,
      linter((view) => {
        const text = view.state.doc.toString()
        return violations.flatMap((v) => {
          const r = findNodeRange(text, v.focusNode)
          return r
            ? [{
                from: r.from,
                to: r.to,
                severity: v.severity === 'Violation' ? 'error' : 'warning',
                message: `${v.component}: ${v.message}`
              }]
            : []
        })
      }, { delay: 0 })
    ]
  }, [violations])

  return (
    <div className="editor">
      <div className="editor-label">{label}</div>
      <CodeMirror
        value={value}
        height="100%"
        extensions={extensions}
        onChange={onChange}
        onCreateEditor={onReady}
        readOnly={readOnly}
        editable={!readOnly}
      />
    </div>
  )
}