import type { TraceStep } from '../types/trace'

/** Index of the last step that has started by `timeMs`, or -1 if none. */
export function getActiveIndex(steps: TraceStep[], timeMs: number): number {
  let index = -1
  for (let i = 0; i < steps.length; i++) {
    if (steps[i].startMs <= timeMs) index = i
  }
  return index
}