import { describe, expect, it } from 'vitest'
import { formatContent } from './content'

describe('formatContent', () => {
  it('pretty-prints JSON objects and arrays', () => {
    expect(formatContent('{"a":1}')).toBe('{\n  "a": 1\n}')
    expect(formatContent('[1,2]')).toBe('[\n  1,\n  2\n]')
  })

  it('leaves plain text untouched', () => {
    expect(formatContent('hello world')).toBe('hello world')
  })

  it('leaves invalid JSON untouched', () => {
    expect(formatContent('{not json')).toBe('{not json')
  })
})
