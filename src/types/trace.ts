export type StepKind =
  | 'user'
  | 'assistant'
  | 'tool_call'
  | 'tool_result'
  | 'error'

export interface Usage {
  inputTokens: number
  outputTokens: number
  costUsd?: number
}

export interface TraceStep {
  id: string
  kind: StepKind
  /** Offset from the start of the run, in milliseconds. */
  startMs: number
  durationMs: number
  title: string
  content: string
  toolName?: string
  /** Links a tool_result or error back to the tool_call that caused it. */
  parentId?: string
  usage?: Usage
}

export interface Trace {
  version: 1
  title: string
  model: string
  startedAt: string
  steps: TraceStep[]
}