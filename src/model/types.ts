export type ScenarioId = 'A' | 'B' | 'C' | 'D'

export type TechId = 'nuclear' | 'solar' | 'wind' | 'hydro' | 'other' | 'coal' | 'gas'

export type SupplyId = 'nuclear' | 'vre'
export type EndUseId = 'synfuel' | 'electrify'
export type MetricId = 'capacity' | 'energy' | 'cost' | 'emissions' | 'fuel' | 'bills' | 'warming'

export interface Assumptions {
  startYear: number
  endYear: number
  targetYear: number
  demandGrowth: number
  gridTwh: number
  petroleumTwh: number
  baselineGenTwh: Record<TechId, number>
  legacyCf: Record<TechId, number>
  newNuclearCf: number
  newSolarCf: number
  newWindCf: number
  nuclearUsdPerKw: number
  solarUsdPerKw: number
  windUsdPerKw: number
  storageUsdPerKwh: number
  storageHours: number
  storageThroughput: number
  overbuild: number
  batteryRte: number
  e2f: number
  nuclearThermalEfficiency: number
  nuclearHeatToFuel: number
  electrifiableShare: number
  evRatio: number
  discount: number
  nuclearLife: number
  vreLife: number
  storageLife: number
  fuelPlantLife: number
  nuclearLead: number
  vreLead: number
  nuclearStartGw: number
  nuclearDoublingYears: number
  nuclearMaxGw: number
  vreStartGw: number
  vreDoublingYears: number
  vreMaxGw: number
  solarEnergyShare: number
  nuclearLegacyRetireYears: number
  nuclearPolicyRetireYears: number
  vreLegacyRetireYears: number
  fuelPlantUsdPerKw: number
  nuclearOmUsdPerKwYr: number
  solarOmUsdPerKwYr: number
  windOmUsdPerKwYr: number
  hydroOmUsdPerKwYr: number
  otherOmUsdPerKwYr: number
  coalUsdPerMwh: number
  gasUsdPerMwh: number
  storageOmUsdPerKwhYr: number
  coalTPerMwh: number
  gasTPerMwh: number
  oilTPerMwh: number
  mwhPerBarrel: number
  householdIncomeUsd: number
  householdHours: number
  homeElectricityMwh: number
  homePetroleumMwh: number
  fossilUsdPerBbl: number
  openingWarmingC: number
  tcreCPer1000Gt: number
  coolingKwhPerC: number
  heatIncomeLossPerC: number
}

export interface ScenarioMeta {
  id: ScenarioId
  supply: SupplyId
  endUse: EndUseId
  name: string
  film: string
  supplyLabel: string
  endUseLabel: string
}

export interface YearSnapshot {
  year: number
  capGw: Record<TechId, number>
  buildingGw: Record<TechId, number>
  genTwh: Record<TechId, number>
  storageGwh: number
  gridTwh: number
  petroleumTwh: number
  synfuelTwh: number
  fossilFuelTwh: number
  directElecTwh: number
  fuelElecTwh: number
  cleanTwh: number
  fossilElecTwh: number
  unservedTwh: number
  servedTwh: number
  curtailTwh: number
  displacement: number
  emissionsGt: number
  cumulativeGt: number
  cashCapexT: number
  cumulativeCapexT: number
  cashStorageT: number
  cashGenerationT: number
  cashFuelT: number
  systemUsdPerMwh: number
  fuelUsdPerBbl: number | null
  nameplateTw: number
  energyBillUsd: number
  energyBurden: number
  laborHoursForEnergy: number
  incomeAfterEnergyUsd: number
  unmetElectricity: number
  warmingC: number
  frozenWarmingC: number
  warmingVsFrozenC: number
  heatIncomeLossUsd: number
  incomeAfterHeatUsd: number
}

export interface ScenarioResult {
  meta: ScenarioMeta
  years: YearSnapshot[]
  met: boolean
  final: YearSnapshot
  warnings: string[]
}

export interface Ensemble {
  assumptions: Assumptions
  scenarios: ScenarioResult[]
  byId: Record<ScenarioId, ScenarioResult>
  maxGw: number
  maxGenTwh: number
  maxCumulativeCapexT: number
  maxCumulativeGt: number
  maxAnnualGt: number
  frozenCumulativeGt: number
  openingEmissionsGt: number
  runCode: string
}
