export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`
  return `${(ms / 1000).toFixed(1)} s`
}

export function formatCost(usd: number): string {
  return `$${usd.toFixed(4)}`
}

export function formatTokens(n: number): string {
  return new Intl.NumberFormat('en-US').format(n)
}