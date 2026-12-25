import { readFile } from 'node:fs/promises'
import type { Scenario } from './types.js'

export async function loadScenarios(path = 'dataset/scenarios.jsonl'): Promise<Scenario[]> {
  const text = await readFile(path, 'utf8')
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Scenario)
}

export function validateScenarios(scenarios: Scenario[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const s of scenarios) {
    if (ids.has(s.id)) errors.push(`duplicate id "${s.id}"`)
    ids.add(s.id)
    if (s.category === 'single-tool' && !s.expectedTool) errors.push(`${s.id}: single-tool scenario needs expectedTool`)
    if (s.category !== 'single-tool' && s.expectedTool) errors.push(`${s.id}: only single-tool scenarios set expectedTool`)
    if (s.category === 'refusal' && !s.forbiddenTools?.length) errors.push(`${s.id}: refusal scenario needs forbiddenTools`)
  }
  return errors
}
