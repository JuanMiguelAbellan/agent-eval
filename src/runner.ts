import { runReActAgent, type ChatClient, type Tool } from 'react-agent-loop'
import type { RunResult, Scenario, ToolCall } from './types.js'

export async function runScenario(scenario: Scenario, tools: Tool[], client: ChatClient, maxIterations = 6): Promise<RunResult> {
  const toolCalls: ToolCall[] = []
  const finalAnswer = await runReActAgent(scenario.question, tools, client, {
    maxIterations,
    onStep: (step) => {
      if (step.type === 'tool_call') toolCalls.push({ tool: step.tool, params: step.params })
    },
  })
  return { scenario, toolCalls, finalAnswer }
}

export async function runAll(scenarios: Scenario[], tools: Tool[], client: ChatClient, onProgress?: (s: Scenario) => void): Promise<RunResult[]> {
  const results: RunResult[] = []
  for (const scenario of scenarios) {
    onProgress?.(scenario)
    results.push(await runScenario(scenario, tools, client))
  }
  return results
}
