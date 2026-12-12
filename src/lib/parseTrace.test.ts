import { describe, expect, it } from 'vitest'
import { sampleTrace } from '../data/sample-trace'
import { parseTrace } from './parseTrace'

const text = (value: unknown) => JSON.stringify(value)

describe('parseTrace', () => {
  it('accepts the sample trace', () => {
    const result = parseTrace(text(sampleTrace))

    expect(result.ok).toBe(true)
    if (result.ok) expect(result.trace.steps).toHaveLength(8)
  })

  it('rejects text that is not JSON', () => {
    expect(parseTrace('not json')).toEqual({
      ok: false,
      error: 'The file is not valid JSON.',
    })
  })

  it('rejects an unsupported version', () => {
    const result = parseTrace(text({ ...sampleTrace, version: 2 }))

    expect(result.ok).toBe(false)
  })

  it('rejects an empty steps array', () => {
    const result = parseTrace(text({ ...sampleTrace, steps: [] }))

    expect(result.ok).toBe(false)
  })

  it('points to the step with an unknown kind', () => {
    const steps = sampleTrace.steps.map((s, i) =>
      i === 0 ? { ...s, kind: 'banana' } : s,
    )
    const result = parseTrace(text({ ...sampleTrace, steps }))

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('steps[0].kind')
  })

  it('rejects duplicated ids', () => {
    const steps = sampleTrace.steps.map((s, i) =>
      i === 1 ? { ...s, id: 's1' } : s,
    )
    const result = parseTrace(text({ ...sampleTrace, steps }))

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('duplicated')
  })

  it('rejects a parentId that points nowhere', () => {
    const steps = sampleTrace.steps.map((s, i) =>
      i === 3 ? { ...s, parentId: 'nope' } : s,
    )
    const result = parseTrace(text({ ...sampleTrace, steps }))

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('parentId')
  })

  it('sorts steps by start time', () => {
    const steps = [...sampleTrace.steps].reverse()
    const result = parseTrace(text({ ...sampleTrace, steps }))

    expect(result.ok).toBe(true)
    if (result.ok) expect(result.trace.steps[0].startMs).toBe(0)
  })
})