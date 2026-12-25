import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createOllamaClient } from 'react-agent-loop'
import { loadScenarios, validateScenarios } from './scenarios.js'
import { buildTools } from './tools.js'
import { runAll } from './runner.js'
import { score, summarize, type Summary } from './metrics.js'
import { reportMarkdown } from './report.js'
import type { ScenarioVerdict } from './types.js'

function flag(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}

async function main() {
  const [cmd] = process.argv.slice(2)
  const scenarios = await loadScenarios()
  const invalid = validateScenarios(scenarios)
  if (invalid.length) throw new Error(`dataset is invalid:\n- ${invalid.join('\n- ')}`)

  if (cmd === 'run') {
    const model = flag('model') ?? 'qwen2.5:3b'
    const host = flag('host') ?? 'http://localhost:11434'
    const client = createOllamaClient({ host, model })
    const tools = buildTools()

    const results = await runAll(scenarios, tools, client, (s) => console.log(`running ${s.id}...`))
    const verdicts = results.map(score)
    const summary = summarize(verdicts)

    await mkdir('results', { recursive: true })
    await writeFile('results/results.json', JSON.stringify({ model, verdicts, summary }, null, 2) + '\n')
    console.log(`wrote results/results.json — tool selection ${(summary.toolSelection.accuracy * 100).toFixed(1)}%`)
    return
  }

  if (cmd === 'report') {
    const raw = JSON.parse(await readFile('results/results.json', 'utf8')) as { model: string; verdicts: ScenarioVerdict[]; summary: Summary }
    await writeFile('results/report.md', reportMarkdown(raw.model, raw.verdicts, raw.summary))
    console.log('wrote results/report.md')
    return
  }

  console.error('usage: cli.ts run [--model m] [--host url] | report')
  process.exit(1)
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
