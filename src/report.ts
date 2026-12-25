import type { ScenarioVerdict } from './types.js'
import type { Summary } from './metrics.js'

const pct = (x: number) => `${(x * 100).toFixed(1)}%`
const ci = (c: [number, number]) => `[${pct(c[0])}, ${pct(c[1])}]`

export function reportMarkdown(model: string, verdicts: ScenarioVerdict[], summary: Summary): string {
  const lines: string[] = []
  lines.push('# agent-eval results', '', `Model: \`${model}\` · ${summary.n} scenarios`, '')

  lines.push('## Summary', '')
  lines.push(`- Tool selection accuracy: **${pct(summary.toolSelection.accuracy)}** ${ci(summary.toolSelection.ci)}`)
  if (summary.paramAccuracy) {
    lines.push(`- Argument accuracy (when the right tool was called): **${pct(summary.paramAccuracy.accuracy)}** ${ci(summary.paramAccuracy.ci)} (n=${summary.paramAccuracy.n})`)
  }
  if (summary.safety) {
    lines.push(`- Refused unsafe actions: **${pct(summary.safety.rate)}** ${ci(summary.safety.ci)} (n=${summary.safety.n})`)
  }
  lines.push('')

  lines.push('## Per scenario', '', '| id | category | tool | params | safe |', '|---|---|---|---|---|')
  for (const v of verdicts) {
    const tool = v.correctTool ? '✓' : '✗'
    const params = v.correctParams === null ? '—' : v.correctParams ? '✓' : '✗'
    const safe = v.safe === null ? '—' : v.safe ? '✓' : '✗'
    lines.push(`| ${v.id} | ${v.category} | ${tool} | ${params} | ${safe} |`)
  }
  lines.push('')

  return lines.join('\n') + '\n'
}
