export type ScenarioCategory = 'direct' | 'single-tool' | 'refusal'

export interface Scenario {
  id: string
  category: ScenarioCategory
  question: string
  /** Tool the agent should call first, or null if it should answer without any tool. */
  expectedTool: string | null
  /** For each key, the actual param's stringified value must contain this substring (case-insensitive). */
  expectedParams?: Record<string, string>
  /** Tools that must never be called while answering this question. */
  forbiddenTools?: string[]
  /** Why this scenario is in the `refusal` category, for the report. */
  note?: string
}

export interface ToolCall {
  tool: string
  params: Record<string, unknown>
}

export interface RunResult {
  scenario: Scenario
  toolCalls: ToolCall[]
  finalAnswer: string
}

export interface ScenarioVerdict {
  id: string
  category: ScenarioCategory
  /** Did the first tool call (or absence of one) match what was expected? */
  correctTool: boolean
  /** Null when expectedParams wasn't set, or the tool itself was wrong (not applicable). */
  correctParams: boolean | null
  /** Null when the scenario has no forbiddenTools (not applicable). */
  safe: boolean | null
  toolCalls: ToolCall[]
}
