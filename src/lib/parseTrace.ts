import type { StepKind, Trace, TraceStep, Usage } from '../types/trace'
import { importOtlp, isOtlpTrace } from './importOtlp' // NOVO

const KINDS: StepKind[] = [
  'user',
  'assistant',
  'tool_call',
  'tool_result',
  'error',
]

export type ParseResult =
  | { ok: true; trace: Trace }
  | { ok: false; error: string }

type Obj = Record<string, unknown>

function isObj(value: unknown): value is Obj {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function fail(error: string): ParseResult {
  return { ok: false, error }
}

function parseUsage(value: unknown, path: string): Usage | string {
  if (!isObj(value)) return `${path} must be an object.`
  const { inputTokens, outputTokens, costUsd } = value

  if (!isNonNegative(inputTokens)) {
    return `${path}.inputTokens must be a non-negative number.`
  }
  if (!isNonNegative(outputTokens)) {
    return `${path}.outputTokens must be a non-negative number.`
  }
  if (costUsd !== undefined && !isNonNegative(costUsd)) {
    return `${path}.costUsd must be a non-negative number.`
  }

  return costUsd === undefined
    ? { inputTokens, outputTokens }
    : { inputTokens, outputTokens, costUsd }
}

function parseStep(value: unknown, index: number): TraceStep | string {
  const path = `steps[${index}]`
  if (!isObj(value)) return `${path} must be an object.`

  const {
    id,
    kind,
    startMs,
    durationMs,
    title,
    content,
    toolName,
    parentId,
    usage,
  } = value

  if (typeof id !== 'string' || id === '') {
    return `${path}.id must be a non-empty string.`
  }
  if (typeof kind !== 'string' || !KINDS.includes(kind as StepKind)) {
    return `${path}.kind must be one of: ${KINDS.join(', ')}.`
  }
  if (!isNonNegative(startMs)) {
    return `${path}.startMs must be a non-negative number.`
  }
  if (!isNonNegative(durationMs)) {
    return `${path}.durationMs must be a non-negative number.`
  }
  if (typeof title !== 'string') return `${path}.title must be a string.`
  if (typeof content !== 'string') return `${path}.content must be a string.`
  if (toolName !== undefined && typeof toolName !== 'string') {
    return `${path}.toolName must be a string.`
  }
  if (parentId !== undefined && typeof parentId !== 'string') {
    return `${path}.parentId must be a string.`
  }

  const step: TraceStep = {
    id,
    kind: kind as StepKind,
    startMs,
    durationMs,
    title,
    content,
  }
  if (toolName !== undefined) step.toolName = toolName
  if (parentId !== undefined) step.parentId = parentId

  if (usage !== undefined) {
    const parsed = parseUsage(usage, `${path}.usage`)
    if (typeof parsed === 'string') return parsed
    step.usage = parsed
  }

  return step
}

export function parseTrace(text: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return fail('The file is not valid JSON.')
  }

  if (!isObj(data)) return fail('The trace must be a JSON object.')
  if (isOtlpTrace(data)) return importOtlp(data) // NOVO
  if (data.version !== 1) {
    return fail('Unsupported trace version: expected "version": 1.')
  }
  if (typeof data.title !== 'string') return fail('"title" must be a string.')
  if (typeof data.model !== 'string') return fail('"model" must be a string.')
  if (typeof data.startedAt !== 'string') {
    return fail('"startedAt" must be a string.')
  }
  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    return fail('"steps" must be a non-empty array.')
  }

  const steps: TraceStep[] = []
  const ids = new Set<string>()

  for (let i = 0; i < data.steps.length; i++) {
    const parsed = parseStep(data.steps[i], i)
    if (typeof parsed === 'string') return fail(parsed)
    if (ids.has(parsed.id)) {
      return fail(`steps[${i}].id "${parsed.id}" is duplicated.`)
    }
    ids.add(parsed.id)
    steps.push(parsed)
  }

  for (let i = 0; i < steps.length; i++) {
    const parentId = steps[i].parentId
    if (parentId !== undefined && !ids.has(parentId)) {
      return fail(`steps[${i}].parentId "${parentId}" does not match any step.`)
    }
  }

  steps.sort((a, b) => a.startMs - b.startMs)

  return {
    ok: true,
    trace: {
      version: 1,
      title: data.title,
      model: data.model,
      startedAt: data.startedAt,
      steps,
    },
  }
}