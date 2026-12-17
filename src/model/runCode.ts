import type { Assumptions } from './types'

/** Stable short id so a video can be matched to the inputs that produced it. */
export function runCode(assumptions: Assumptions): string {
  const serial = JSON.stringify(assumptions)
  let hash = 2166136261
  for (let i = 0; i < serial.length; i += 1) {
    hash ^= serial.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}
