import { describe, expect, it } from 'vitest'
import { sampleTrace } from '../data/sample-trace'
import { summarizeTrace } from './trace'

describe('summarizeTrace', () => {
  it('summarizes the sample trace', () => {
    const summary = summarizeTrace(sampleTrace)

    expect(summary.durationMs).toBe(14800)
    expect(summary.inputTokens).toBe(1360)
    expect(summary.outputTokens).toBe(234)
    expect(summary.costUsd).toBeCloseTo(0.0061, 6)
    expect(summary.toolCalls).toBe(2)
    expect(summary.errors).toBe(1)
  })

  it('returns zeros for an empty trace', () => {
    const summary = summarizeTrace({ ...sampleTrace, steps: [] })

    expect(summary).toEqual({
      durationMs: 0,
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      toolCalls: 0,
      errors: 0,
    })
  })

  it('links every tool result and error to an existing step', () => {
    const ids = new Set(sampleTrace.steps.map((s) => s.id))
    const linked = sampleTrace.steps.filter((s) => s.parentId)

    expect(linked.length).toBeGreaterThan(0)
    for (const step of linked) {
      expect(ids.has(step.parentId as string)).toBe(true)
    }
  })
})
