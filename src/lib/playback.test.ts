import { describe, expect, it } from 'vitest'
import { sampleTrace } from '../data/sample-trace'
import { getActiveIndex } from './playback'

describe('getActiveIndex', () => {
  const steps = sampleTrace.steps

  it('returns -1 before the first step', () => {
    expect(getActiveIndex(steps, -1)).toBe(-1)
  })

  it('activates a step exactly at its start time', () => {
    expect(getActiveIndex(steps, 0)).toBe(0)
    expect(getActiveIndex(steps, 119)).toBe(0)
    expect(getActiveIndex(steps, 120)).toBe(1)
    expect(getActiveIndex(steps, 9520)).toBe(3)
  })

  it('returns the last step at the end of the run', () => {
    expect(getActiveIndex(steps, 14800)).toBe(steps.length - 1)
  })
})