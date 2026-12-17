/** Hours in the modeled year. Spec benchmark uses 8,760. */
export const HOURS_PER_YEAR = 8760

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Average continuous power, TW, for an annual energy total in TWh. */
export function averagePowerTw(twhPerYear: number): number {
  return twhPerYear / HOURS_PER_YEAR
}

/** Nameplate TW required to deliver `twhPerYear` at capacity factor `cf`. */
export function capacityTw(twhPerYear: number, capacityFactor: number): number {
  return twhPerYear / (HOURS_PER_YEAR * capacityFactor)
}

/**
 * Overnight capital, trillion USD.
 * 1 TW = 1e9 kW, so TW × $/kW / 1000 = $ trillion.
 */
export function capexTrillionUsd(capacityTwValue: number, usdPerKw: number): number {
  return (capacityTwValue * usdPerKw) / 1000
}

/** Capital recovery factor. CRF(0, N) = 1/N. */
export function capitalRecoveryFactor(discountRate: number, years: number): number {
  if (years <= 0) return 0
  if (discountRate <= 1e-9) return 1 / years
  const compound = (1 + discountRate) ** years
  return (discountRate * compound) / (compound - 1)
}

/**
 * Generation that must be produced per unit of electricity delivered when a
 * share of delivered energy passes through storage and the fleet is overbuilt.
 * Spec illustration: 80% through storage, 90% round-trip → 1.0889×.
 */
export function vreLossFactor(storageThroughput: number, roundTripEfficiency: number, overbuild: number): number {
  const share = clamp(storageThroughput, 0, 0.98)
  const efficiency = Math.max(roundTripEfficiency, 0.05)
  return (1 - share + share / efficiency) * Math.max(overbuild, 1)
}

/** Usable storage energy, TWh, for a delivered average power held `hours`. */
export function storageEnergyTwh(averagePowerTwValue: number, hours: number): number {
  return averagePowerTwValue * hours
}

/** Storage overnight capital, trillion USD. 1 TWh = 1e9 kWh. */
export function storageCapexTrillionUsd(energyTwh: number, usdPerKwh: number): number {
  return (energyTwh * usdPerKwh) / 1000
}

/**
 * Electricity, TWh, required to deliver `chemicalTwh` of synthetic fuel
 * when `e2f` already includes the electricity-consuming steps in the boundary.
 */
export function electricityForFuelTwh(chemicalTwh: number, electricityToFuel: number): number {
  return chemicalTwh / electricityToFuel
}

export function smoothstep(value: number): number {
  const x = clamp(value, 0, 1)
  return x * x * (3 - 2 * x)
}

export function growthFactor(rate: number, years: number): number {
  return (1 + rate) ** years
}

/** GW of legacy plant that would produce `twh` at `capacityFactor`. */
export function legacyGw(twh: number, capacityFactor: number): number {
  return twh / (capacityFactor * (HOURS_PER_YEAR / 1000))
}
