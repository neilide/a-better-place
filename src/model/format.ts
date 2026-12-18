export function formatTwh(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 100) return `${Math.round(value).toLocaleString('en-US')} TWh`
  return `${value.toFixed(0)} TWh`
}

export function formatTw(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 100) return `${Math.round(value).toLocaleString('en-US')} TW`
  if (abs >= 10) return `${value.toFixed(1)} TW`
  return `${value.toFixed(2)} TW`
}

export function formatGw(value: number): string {
  if (Math.abs(value) >= 10_000) return `${(value / 1000).toFixed(1)} TW`
  return `${Math.round(value).toLocaleString('en-US')} GW`
}

export function formatTrillion(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (Math.abs(value) >= 100) return `$${Math.round(value).toLocaleString('en-US')}T`
  return `$${value.toFixed(1)}T`
}

export function formatDollarsPerMwh(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return `$${Math.round(value)}/MWh`
}

export function formatBarrel(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—'
  return `$${Math.round(value)}/bbl`
}

export function formatGt(value: number): string {
  if (Math.abs(value) >= 100) return `${Math.round(value).toLocaleString('en-US')} Gt`
  if (Math.abs(value) >= 10) return `${value.toFixed(0)} Gt`
  return `${value.toFixed(1)} Gt`
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function formatDollars(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const sign = value < 0 ? '−' : ''
  return `${sign}$${Math.abs(Math.round(value)).toLocaleString('en-US')}`
}

export function formatDegrees(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return `${value.toFixed(2)}°C`
}

export function formatDegreesDelta(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${Math.abs(value).toFixed(2)}°C`
}

export function formatHours(hours: number): string {
  const rounded = Math.round(hours)
  if (rounded < 24) return `${rounded} h`
  const days = rounded / 24
  const label = Number.isInteger(days) ? String(days) : days.toFixed(1)
  return days === 1 ? '1 day' : `${label} days`
}
