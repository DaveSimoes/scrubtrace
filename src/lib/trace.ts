import type { Trace } from '../types/trace'

export interface TraceSummary {
  durationMs: number
  inputTokens: number
  outputTokens: number
  costUsd: number
  toolCalls: number
  errors: number
}

export function summarizeTrace(trace: Trace): TraceSummary {
  let durationMs = 0
  let inputTokens = 0
  let outputTokens = 0
  let costUsd = 0
  let toolCalls = 0
  let errors = 0

  for (const step of trace.steps) {
    durationMs = Math.max(durationMs, step.startMs + step.durationMs)
    inputTokens += step.usage?.inputTokens ?? 0
    outputTokens += step.usage?.outputTokens ?? 0
    costUsd += step.usage?.costUsd ?? 0
    if (step.kind === 'tool_call') toolCalls += 1
    if (step.kind === 'error') errors += 1
  }

  return { durationMs, inputTokens, outputTokens, costUsd, toolCalls, errors }
}