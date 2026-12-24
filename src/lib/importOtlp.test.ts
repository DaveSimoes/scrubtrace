import { describe, expect, it } from 'vitest'
import otel from '../data/otel-flight-search.json'
import { importOtlp, isOtlpTrace } from './importOtlp'
import { parseTrace } from './parseTrace'
import { summarizeTrace } from './trace'

function load() {
  const result = importOtlp(otel)
  if (!result.ok) throw new Error(result.error)
  return result.trace
}

describe('importOtlp', () => {
  it('recognizes an OTLP file', () => {
    expect(isOtlpTrace(otel)).toBe(true)
    expect(isOtlpTrace({ version: 1 })).toBe(false)
  })

  it('turns the 6 spans into 8 steps in order', () => {
    const kinds = load().steps.map((step) => step.kind)

    expect(kinds).toEqual([
      'user',
      'assistant',
      'tool_call',
      'error',
      'assistant',
      'tool_call',
      'tool_result',
      'assistant',
    ])
  })

  it('computes timings and links errors and results to their tool call', () => {
    const steps = load().steps
    const call = steps[2]
    const error = steps[3]
    const result = steps[6]

    expect(call).toMatchObject({
      kind: 'tool_call',
      startMs: 1520,
      durationMs: 8000,
      toolName: 'search_flights',
    })
    expect(error).toMatchObject({
      kind: 'error',
      startMs: 9520,
      parentId: call.id,
    })
    expect(error.content).toContain('timed out after 8000 ms')
    expect(result).toMatchObject({
      kind: 'tool_result',
      startMs: 12600,
      parentId: steps[5].id,
    })
  })

  it('produces the same summary as the hand-written sample', () => {
    const summary = summarizeTrace(load())

    expect(summary.durationMs).toBe(14800)
    expect(summary.inputTokens).toBe(1360)
    expect(summary.outputTokens).toBe(234)
    expect(summary.toolCalls).toBe(2)
    expect(summary.errors).toBe(1)
  })

  it('takes the title and model from the spans', () => {
    const trace = load()

    expect(trace.title).toBe('invoke_agent flight-assistant')
    expect(trace.model).toBe('example-model')
  })

  it('is picked up automatically by parseTrace', () => {
    const result = parseTrace(JSON.stringify(otel))

    expect(result.ok).toBe(true)
    if (result.ok) expect(result.trace.steps).toHaveLength(8)
  })

  it('rejects a file without spans', () => {
    expect(importOtlp({ resourceSpans: [] }).ok).toBe(false)
  })

  it('ignores spans it does not understand', () => {
    const result = importOtlp({
      resourceSpans: [
        {
          scopeSpans: [
            {
              spans: [
                {
                  spanId: 'a',
                  name: 'http GET',
                  startTimeUnixNano: '1',
                  endTimeUnixNano: '2',
                },
              ],
            },
          ],
        },
      ],
    })

    expect(result.ok).toBe(false)
  })
})