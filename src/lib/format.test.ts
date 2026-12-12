import { describe, expect, it } from 'vitest'
import { formatCost, formatDuration, formatTokens } from './format'

describe('format helpers', () => {
  it('formats durations', () => {
    expect(formatDuration(450)).toBe('450 ms')
    expect(formatDuration(14800)).toBe('14.8 s')
  })

  it('formats cost with four decimals', () => {
    expect(formatCost(0.0061)).toBe('$0.0061')
  })

  it('formats token counts with separators', () => {
    expect(formatTokens(1360)).toBe('1,360')
  })
})