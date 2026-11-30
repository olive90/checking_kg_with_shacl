export function buildReport(result, fileName = 'pasted-data.ttl') {
  if (!result) return null

  const m = fileName.match(/kg_(\d+[km]?)_/i)
  const n = result.inputTriples ?? 0
  const tier = m ? m[1].toLowerCase() : n >= 100000 ? '100k' : n >= 10000 ? '10k' : '1k'

  return {
    tier,
    dataset_file: `datasets/${fileName}`,
    input_triples: result.inputTriples,
    inference: result.inference,
    conforms: result.conforms,
    total_results: (result.violations ?? []).length,
    timing_sec: result.timing,
    violations: (result.violations ?? []).map((v) => ({
      focus_node: v.focusNode,
      result_path: v.path || null,
      constraint_component: v.componentIri,
      severity: v.severityIri,
      message: v.message
    }))
  }
}