import type { StepKind } from '../types/trace'

export const KIND_STYLES: Record<
  StepKind,
  { label: string; classes: string; dot: string }
> = {
  user: {
    label: 'User',
    classes: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    dot: 'bg-sky-400',
  },
  assistant: {
    label: 'Model',
    classes: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
    dot: 'bg-violet-400',
  },
  tool_call: {
    label: 'Tool call',
    classes: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    dot: 'bg-amber-400',
  },
  tool_result: {
    label: 'Tool result',
    classes: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    dot: 'bg-emerald-400',
  },
  error: {
    label: 'Error',
    classes: 'border-red-500/40 bg-red-500/10 text-red-300',
    dot: 'bg-red-400',
  },
}