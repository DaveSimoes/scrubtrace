import type { Trace } from '../types/trace'

export const sampleTrace: Trace = {
  version: 1,
  title: 'Flight search that recovers from a timeout',
  model: 'example-model',
  startedAt: '2026-12-11T20:00:00Z',
  steps: [
    {
      id: 's1',
      kind: 'user',
      startMs: 0,
      durationMs: 0,
      title: 'User request',
      content:
        'Find the cheapest direct flight from Rio de Janeiro to Lisbon next Friday and tell me if it fits under $900.',
    },
    {
      id: 's2',
      kind: 'assistant',
      startMs: 120,
      durationMs: 1400,
      title: 'Plan',
      content:
        "I'll search direct flights for next Friday, then compare the cheapest one against the $900 budget.",
      usage: { inputTokens: 180, outputTokens: 64, costUsd: 0.0012 },
    },
    {
      id: 's3',
      kind: 'tool_call',
      startMs: 1520,
      durationMs: 8000,
      title: 'search_flights',
      toolName: 'search_flights',
      content: '{"from":"GIG","to":"LIS","date":"2026-12-18","direct":true}',
    },
    {
      id: 's4',
      kind: 'error',
      startMs: 9520,
      durationMs: 0,
      title: 'Tool timeout',
      toolName: 'search_flights',
      parentId: 's3',
      content: 'search_flights timed out after 8000 ms',
    },
    {
      id: 's5',
      kind: 'assistant',
      startMs: 9600,
      durationMs: 1100,
      title: 'Recovery',
      content:
        'The search timed out. I will retry with a smaller result limit.',
      usage: { inputTokens: 420, outputTokens: 52, costUsd: 0.0018 },
    },
    {
      id: 's6',
      kind: 'tool_call',
      startMs: 10700,
      durationMs: 1900,
      title: 'search_flights',
      toolName: 'search_flights',
      content:
        '{"from":"GIG","to":"LIS","date":"2026-12-18","direct":true,"maxResults":5}',
    },
    {
      id: 's7',
      kind: 'tool_result',
      startMs: 12600,
      durationMs: 0,
      title: 'search_flights result',
      toolName: 'search_flights',
      parentId: 's6',
      content:
        '[{"flight":"AL204","priceUsd":842},{"flight":"AL310","priceUsd":915},{"flight":"AL118","priceUsd":968}]',
    },
    {
      id: 's8',
      kind: 'assistant',
      startMs: 12700,
      durationMs: 2100,
      title: 'Final answer',
      content:
        'The cheapest direct flight is AL204 at $842, which fits under your $900 budget. The next options are $915 and $968, both over budget.',
      usage: { inputTokens: 760, outputTokens: 118, costUsd: 0.0031 },
    },
  ],
}