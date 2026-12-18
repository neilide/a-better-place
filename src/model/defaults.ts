import type { Assumptions, TechId } from './types'

/**
 * Illustrative 2026 global totals for the arithmetic prototype.
 * Electricity sums to 30,000 TWh. Petroleum is the spec's 65,000 TWh seed.
 * These are editable scenario inputs, not a statistical baseline.
 */
export const BASELINE_GEN_TWH = {
  nuclear: 2_800,
  hydro: 4_400,
  wind: 2_600,
  solar: 2_200,
  coal: 10_400,
  gas: 6_700,
  other: 900,
} as const

export const LEGACY_CF = {
  nuclear: 0.8,
  hydro: 0.4,
  wind: 0.33,
  solar: 0.16,
  coal: 0.55,
  gas: 0.45,
  other: 0.5,
} as const

/**
 * The $3,000/kW nuclear price is the electric price of a plant at this efficiency.
 * Reactor cost follows heat. A higher heat-to-electricity efficiency then needs
 * less heat, and less of that priced plant, for the same electricity.
 */
export const NUCLEAR_REFERENCE_EFFICIENCY = 0.33

export const defaultAssumptions: Assumptions = {
  startYear: 2026,
  endYear: 2076,
  targetYear: 2056,
  demandGrowth: 0,
  gridTwh: 30_000,
  petroleumTwh: 65_000,
  baselineGenTwh: { ...BASELINE_GEN_TWH },
  legacyCf: { ...LEGACY_CF },
  newNuclearCf: 0.9,
  newSolarCf: 0.2,
  newWindCf: 0.35,
  nuclearUsdPerKw: 3_000,
  solarUsdPerKw: 450,
  windUsdPerKw: 1_300,
  storageUsdPerKwh: 100,
  storageHours: 24,
  storageThroughput: 0.45,
  overbuild: 1.1,
  batteryRte: 0.9,
  e2f: 0.6,
  nuclearThermalEfficiency: 0.33,
  nuclearHeatToFuel: 0.5,
  electrifiableShare: 0.72,
  evRatio: 0.31,
  discount: 0.07,
  nuclearLife: 60,
  vreLife: 30,
  storageLife: 15,
  fuelPlantLife: 30,
  nuclearLead: 5,
  vreLead: 1,
  nuclearStartGw: 20,
  nuclearDoublingYears: 4,
  nuclearMaxGw: 550,
  vreStartGw: 500,
  vreDoublingYears: 5,
  vreMaxGw: 4_000,
  solarEnergyShare: 0.62,
  nuclearLegacyRetireYears: 40,
  nuclearPolicyRetireYears: 20,
  vreLegacyRetireYears: 25,
  fuelPlantUsdPerKw: 400,
  nuclearOmUsdPerKwYr: 120,
  solarOmUsdPerKwYr: 15,
  windOmUsdPerKwYr: 35,
  hydroOmUsdPerKwYr: 30,
  otherOmUsdPerKwYr: 45,
  coalUsdPerMwh: 40,
  gasUsdPerMwh: 60,
  storageOmUsdPerKwhYr: 1,
  coalTPerMwh: 0.82,
  gasTPerMwh: 0.4,
  oilTPerMwh: 0.25,
  mwhPerBarrel: 1.7,
  householdIncomeUsd: 20_000,
  householdHours: 1_800,
  homeElectricityMwh: 4,
  homePetroleumMwh: 12,
  fossilUsdPerBbl: 80,
  openingWarmingC: 1.3,
  tcreCPer1000Gt: 0.45,
  coolingKwhPerC: 200,
  heatIncomeLossPerC: 0,
}

export type PresetId = 'benchmark' | 'fastNuclear' | 'sevenDay' | 'cheapSolar' | 'growth'

export const PRESET_LABELS: { id: PresetId; label: string }[] = [
  { id: 'benchmark', label: 'Benchmark' },
  { id: 'fastNuclear', label: 'Faster nuclear build' },
  { id: 'sevenDay', label: '7-day storage' },
  { id: 'cheapSolar', label: 'Lower solar cost' },
  { id: 'growth', label: 'Demand grows' },
]

/** Scale the 2026 generation mix with grid electricity so the opening balance still closes. */
export function withGridTwh(assumptions: Assumptions, gridTwh: number): Assumptions {
  const ratio = gridTwh / defaultAssumptions.gridTwh
  const baselineGenTwh = Object.fromEntries(
    (Object.keys(BASELINE_GEN_TWH) as TechId[]).map((tech) => [tech, BASELINE_GEN_TWH[tech] * ratio]),
  ) as Record<TechId, number>
  return { ...assumptions, gridTwh, baselineGenTwh }
}

export function assumptionsForPreset(id: PresetId): Assumptions {
  const base: Assumptions = {
    ...defaultAssumptions,
    baselineGenTwh: { ...defaultAssumptions.baselineGenTwh },
    legacyCf: { ...defaultAssumptions.legacyCf },
  }
  if (id === 'benchmark') return base
  if (id === 'fastNuclear') {
    return { ...base, nuclearStartGw: 40, nuclearDoublingYears: 3, nuclearMaxGw: 800, nuclearLead: 4 }
  }
  if (id === 'sevenDay') {
    return {
      ...base,
      storageHours: 168,
      storageThroughput: 0.8,
      overbuild: 1.1,
      storageUsdPerKwh: 70,
    }
  }
  if (id === 'cheapSolar') {
    return { ...base, solarUsdPerKw: 300, storageUsdPerKwh: 70, windUsdPerKw: 1_000 }
  }
  return { ...base, demandGrowth: 0.015 }
}
