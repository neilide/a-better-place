import { NUCLEAR_REFERENCE_EFFICIENCY } from './defaults'
import { householdAccount } from './flourishing'
import { scenarioMeta } from './scenarios'
import {
  HOURS_PER_YEAR,
  capitalRecoveryFactor,
  clamp,
  growthFactor,
  legacyGw,
  vreLossFactor,
} from './physics'
import { formatHours } from './format'
import { runCode } from './runCode'
import type {
  Assumptions,
  Ensemble,
  ScenarioId,
  ScenarioResult,
  TechId,
  YearSnapshot,
} from './types'
import type { ScenarioMeta } from './types'

const TECHS: TechId[] = ['nuclear', 'solar', 'wind', 'hydro', 'other', 'coal', 'gas']

interface Plant {
  gw: number
  commissionYear: number
  life: number
  overnight: number
  tech: 'nuclear' | 'solar' | 'wind'
}

interface Store {
  gwh: number
  commissionYear: number
  life: number
  overnight: number
}

interface FuelPlant {
  twOut: number
  commissionYear: number
  life: number
  overnight: number
}

interface Pending {
  tech: 'nuclear' | 'solar' | 'wind'
  gw: number
  startYear: number
  commissionYear: number
  overnight: number
  lead: number
}

function emptyGen(): Record<TechId, number> {
  return { nuclear: 0, solar: 0, wind: 0, hydro: 0, other: 0, coal: 0, gas: 0 }
}

function remain(year: number, start: number, years: number): number {
  if (years <= 0) return 0
  return clamp(1 - (year - start) / years, 0, 1)
}

function buildRate(year: number, startYear: number, startGw: number, doublingYears: number, maxGw: number): number {
  const elapsed = Math.max(0, year - startYear)
  const ramped = startGw * 2 ** (elapsed / Math.max(doublingYears, 0.25))
  return Math.min(maxGw, ramped)
}

function desiredFraction(assumptions: Assumptions, year: number): number {
  if (year <= assumptions.startYear) return 0
  if (year >= assumptions.targetYear) return 1
  return (year - assumptions.startYear) / (assumptions.targetYear - assumptions.startYear)
}

/** Electricity, TWh, to fully displace one year's petroleum under the electric fuel route. */
export function extraElectricityPerPetroleum(assumptions: Assumptions, endUse: ScenarioMeta['endUse']): number {
  if (endUse === 'synfuel') return 1 / assumptions.e2f
  const residual = 1 - assumptions.electrifiableShare
  return assumptions.electrifiableShare * assumptions.evRatio + residual / assumptions.e2f
}

function thermalEfficiency(assumptions: Assumptions): number {
  return Math.max(assumptions.nuclearThermalEfficiency, 0.05)
}

/** Reference-plant megawatt-hours charged for one megawatt-hour of delivered electricity. */
export function nuclearElectricCarrier(assumptions: Assumptions): number {
  return NUCLEAR_REFERENCE_EFFICIENCY / thermalEfficiency(assumptions)
}

/** Reference-plant megawatt-hours a nuclear plant must be built for, per chemical megawatt-hour of fuel. */
export function nuclearHeatCarrier(assumptions: Assumptions): number {
  const heatToFuel = Math.max(assumptions.nuclearHeatToFuel, 0.05)
  return NUCLEAR_REFERENCE_EFFICIENCY / heatToFuel
}

/** Reference-plant energy required to displace one unit of petroleum. */
export function carrierPerPetroleum(
  assumptions: Assumptions,
  supply: ScenarioMeta['supply'],
  endUse: ScenarioMeta['endUse'],
): number {
  if (supply === 'vre') return extraElectricityPerPetroleum(assumptions, endUse)
  const heat = nuclearHeatCarrier(assumptions)
  if (endUse === 'synfuel') return heat
  const residual = 1 - assumptions.electrifiableShare
  const electric = nuclearElectricCarrier(assumptions)
  return assumptions.electrifiableShare * assumptions.evRatio * electric + residual * heat
}

function chemicalCarrier(assumptions: Assumptions, supply: ScenarioMeta['supply']): number {
  return supply === 'nuclear' ? nuclearHeatCarrier(assumptions) : 1 / Math.max(assumptions.e2f, 0.05)
}

function gwPerTwh(capacityFactor: number): number {
  return 1 / (capacityFactor * (HOURS_PER_YEAR / 1000))
}

export function simulateScenario(assumptions: Assumptions, id: ScenarioId): ScenarioResult {
  const meta = scenarioMeta(id)
  const loss = meta.supply === 'vre'
    ? vreLossFactor(assumptions.storageThroughput, assumptions.batteryRte, assumptions.overbuild)
    : 1

  const plants: Plant[] = []
  const pending: Pending[] = []
  const stores: Store[] = []
  const fuelPlants: FuelPlant[] = []
  const years: YearSnapshot[] = []

  let cumulativeCapex = 0
  let cumulativeGt = 0
  let openingAnnualGt = 0
  let frozenCumulativeGt = 0
  let cumulativeGenCash = 0
  let cumulativeStorageCash = 0
  let cumulativeFuelCash = 0

  const coalMax = assumptions.baselineGenTwh.coal
  const gasMax = assumptions.baselineGenTwh.gas
  const fossilMax = coalMax + gasMax

  for (let year = assumptions.startYear; year <= assumptions.endYear; year += 1) {
    for (const job of pending) {
      if (job.commissionYear === year) {
        plants.push({
          gw: job.gw,
          commissionYear: year,
          life: job.tech === 'nuclear' ? assumptions.nuclearLife : assumptions.vreLife,
          overnight: job.overnight,
          tech: job.tech,
        })
      }
    }
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      if (pending[i].commissionYear === year) pending.splice(i, 1)
    }
    for (let i = plants.length - 1; i >= 0; i -= 1) {
      if (year >= plants[i].commissionYear + plants[i].life) plants.splice(i, 1)
    }
    for (let i = stores.length - 1; i >= 0; i -= 1) {
      if (year >= stores[i].commissionYear + stores[i].life) stores.splice(i, 1)
    }
    for (let i = fuelPlants.length - 1; i >= 0; i -= 1) {
      if (year >= fuelPlants[i].commissionYear + fuelPlants[i].life) fuelPlants.splice(i, 1)
    }

    const horizon = year + (meta.supply === 'nuclear' ? assumptions.nuclearLead : assumptions.vreLead)
    if (horizon <= assumptions.endYear) {
      queueStarts(assumptions, meta, year, horizon, plants, pending, loss)
    }

    const elapsed = year - assumptions.startYear
    const scale = growthFactor(assumptions.demandGrowth, elapsed)
    const grid = assumptions.gridTwh * scale
    const petroleum = assumptions.petroleumTwh * scale

    const legacyNuclearYears = meta.supply === 'nuclear'
      ? assumptions.nuclearLegacyRetireYears
      : assumptions.nuclearPolicyRetireYears
    const legacyNuclearTwh = assumptions.baselineGenTwh.nuclear * remain(year, assumptions.startYear, legacyNuclearYears)
    const legacyWindTwh = assumptions.baselineGenTwh.wind * remain(year, assumptions.startYear, assumptions.vreLegacyRetireYears)
    const legacySolarTwh = assumptions.baselineGenTwh.solar * remain(year, assumptions.startYear, assumptions.vreLegacyRetireYears)
    const hydroTwh = assumptions.baselineGenTwh.hydro
    const otherTwh = assumptions.baselineGenTwh.other

    let nuclearGw = sumGw(plants, 'nuclear')
    let solarGw = sumGw(plants, 'solar')
    let windGw = sumGw(plants, 'wind')
    const referenceScale = meta.supply === 'nuclear' ? nuclearElectricCarrier(assumptions) : 1
    const newNuclearTwh = nuclearGw * assumptions.newNuclearCf * (HOURS_PER_YEAR / 1000) / referenceScale
    const newSolarTwh = solarGw * assumptions.newSolarCf * (HOURS_PER_YEAR / 1000)
    const newWindTwh = windGw * assumptions.newWindCf * (HOURS_PER_YEAR / 1000)

    const legacyNuclearGw = legacyGw(assumptions.baselineGenTwh.nuclear, assumptions.legacyCf.nuclear)
      * remain(year, assumptions.startYear, legacyNuclearYears)
      * referenceScale
    const legacyWindGw = legacyGw(assumptions.baselineGenTwh.wind, assumptions.legacyCf.wind)
      * remain(year, assumptions.startYear, assumptions.vreLegacyRetireYears)
    const legacySolarGw = legacyGw(assumptions.baselineGenTwh.solar, assumptions.legacyCf.solar)
      * remain(year, assumptions.startYear, assumptions.vreLegacyRetireYears)
    nuclearGw += legacyNuclearGw
    solarGw += legacySolarGw
    windGw += legacyWindGw

    let clean = 0
    let deliveredNewVre = 0
    if (meta.supply === 'nuclear') {
      clean = newNuclearTwh + legacyNuclearTwh + legacyWindTwh + legacySolarTwh + hydroTwh + otherTwh
    } else {
      // Existing wind and solar keep the energy they already deliver. New wind and
      // solar pay storage and overbuild losses, matching the capacity that was built.
      deliveredNewVre = (newSolarTwh + newWindTwh) / loss
      clean = hydroTwh + otherTwh + legacyNuclearTwh + legacyWindTwh + legacySolarTwh + deliveredNewVre
    }

    const fossilNeed = Math.max(0, grid - clean)
    const fossilElec = Math.min(fossilNeed, fossilMax)
    const unserved = fossilNeed - fossilElec
    const surplus = Math.max(0, clean - grid)
    const surplusCharged = surplus * referenceScale
    const elecPerPetro = carrierPerPetroleum(assumptions, meta.supply, meta.endUse)
    const usableSurplus = Math.min(surplusCharged, petroleum * elecPerPetro)
    const displaced = elecPerPetro > 0 ? usableSurplus / elecPerPetro : 0
    const curtail = Math.max(0, surplusCharged - usableSurplus) / referenceScale
    const fuelCarrier = chemicalCarrier(assumptions, meta.supply)

    let fuelElec = 0
    let directElec = 0
    let synfuel = 0
    if (meta.endUse === 'synfuel') {
      fuelElec = displaced * fuelCarrier
      synfuel = displaced
    } else {
      directElec = displaced * assumptions.electrifiableShare * assumptions.evRatio
      fuelElec = displaced * (1 - assumptions.electrifiableShare) * fuelCarrier
      synfuel = displaced * (1 - assumptions.electrifiableShare)
    }
    const fossilFuel = Math.max(0, petroleum - displaced)
    const gridServed = grid - unserved
    const served = gridServed + directElec + fuelElec

    const coalGen = Math.min(fossilElec, coalMax)
    const gasGen = fossilElec - coalGen
    const emissions = (
      coalGen * assumptions.coalTPerMwh
      + gasGen * assumptions.gasTPerMwh
      + fossilFuel * assumptions.oilTPerMwh
    ) / 1000

    const genCash = spendPending(pending, year)
    const storageTargetGwh = storageTarget(
      assumptions,
      meta.supply,
      clean,
      deliveredNewVre,
      hydroTwh + otherTwh + legacyNuclearTwh + legacyWindTwh + legacySolarTwh,
      served,
    )
    const storageCash = syncStorage(stores, storageTargetGwh, year, assumptions)
    const fuelTargetTw = synfuel / HOURS_PER_YEAR
    const fuelCash = syncFuel(fuelPlants, fuelTargetTw, year, assumptions)

    cumulativeGenCash += genCash
    cumulativeStorageCash += storageCash
    cumulativeFuelCash += fuelCash
    const cash = genCash + storageCash + fuelCash
    cumulativeCapex += cash
    cumulativeGt += emissions

    const annualized = annualizedCapital(plants, stores, fuelPlants, assumptions)
    const om = operatingCost(
      assumptions,
      {
        nuclear: nuclearGw,
        solar: solarGw,
        wind: windGw,
        hydro: legacyGw(assumptions.baselineGenTwh.hydro, assumptions.legacyCf.hydro),
        other: legacyGw(assumptions.baselineGenTwh.other, assumptions.legacyCf.other),
        coal: 0,
        gas: 0,
      },
      coalGen,
      gasGen,
      stores,
    )
    const systemUsd = served > 1e-6 ? (annualized + om) / (served * 1e6) : 0

    let fuelUsd: number | null = null
    if (synfuel > 1) {
      const plantAnnual = fuelPlants.reduce(
        (sum, plant) => sum + plant.overnight * capitalRecoveryFactor(assumptions.discount, plant.life),
        0,
      )
      const plantPerMwh = plantAnnual / (synfuel * 1e6)
      const chemPerMwh = systemUsd * chemicalCarrier(assumptions, meta.supply) + plantPerMwh
      fuelUsd = chemPerMwh * assumptions.mwhPerBarrel
    }

    const hydroGw = legacyGw(assumptions.baselineGenTwh.hydro, assumptions.legacyCf.hydro)
    const otherGw = legacyGw(assumptions.baselineGenTwh.other, assumptions.legacyCf.other)
    const coalGw = coalMax > 0 ? legacyGw(coalMax, assumptions.legacyCf.coal) * (coalGen / coalMax) : 0
    const gasGw = gasMax > 0 ? legacyGw(gasMax, assumptions.legacyCf.gas) * (gasGen / gasMax) : 0

    const capGw: Record<TechId, number> = {
      nuclear: nuclearGw,
      solar: solarGw,
      wind: windGw,
      hydro: hydroGw,
      other: otherGw,
      coal: coalGw,
      gas: gasGw,
    }
    const genTwh = emptyGen()
    genTwh.nuclear = newNuclearTwh + legacyNuclearTwh
    genTwh.solar = newSolarTwh + legacySolarTwh
    genTwh.wind = newWindTwh + legacyWindTwh
    genTwh.hydro = hydroTwh
    genTwh.other = otherTwh
    genTwh.coal = coalGen
    genTwh.gas = gasGen

    const buildingGw = emptyGen()
    for (const job of pending) buildingGw[job.tech] += job.gw

    const nameplateTw = TECHS.reduce((sum, tech) => sum + capGw[tech], 0) / 1000
    const storageGwh = stores.reduce((sum, store) => sum + store.gwh, 0)
    if (year === assumptions.startYear) openingAnnualGt = emissions
    frozenCumulativeGt += openingAnnualGt * scale
    const displacement = petroleum > 0 ? displaced / petroleum : 0
    const living = householdAccount(assumptions, {
      endUse: meta.endUse,
      displacement,
      systemUsdPerMwh: systemUsd,
      fuelUsdPerBbl: fuelUsd,
      unservedTwh: unserved,
      gridTwh: grid,
      cumulativeGt,
      frozenCumulativeGt,
    })

    years.push({
      year,
      capGw,
      buildingGw,
      genTwh,
      storageGwh,
      gridTwh: grid,
      petroleumTwh: petroleum,
      synfuelTwh: synfuel,
      fossilFuelTwh: fossilFuel,
      directElecTwh: directElec,
      fuelElecTwh: fuelElec,
      cleanTwh: clean,
      fossilElecTwh: fossilElec,
      unservedTwh: unserved,
      servedTwh: served,
      curtailTwh: curtail,
      displacement,
      emissionsGt: emissions,
      cumulativeGt,
      cashCapexT: cash / 1e12,
      cumulativeCapexT: cumulativeCapex / 1e12,
      cashStorageT: cumulativeStorageCash / 1e12,
      cashGenerationT: cumulativeGenCash / 1e12,
      cashFuelT: cumulativeFuelCash / 1e12,
      systemUsdPerMwh: systemUsd,
      fuelUsdPerBbl: fuelUsd,
      nameplateTw,
      energyBillUsd: living.energyBillUsd,
      energyBurden: living.energyBurden,
      laborHoursForEnergy: living.laborHoursForEnergy,
      incomeAfterEnergyUsd: living.incomeAfterEnergyUsd,
      unmetElectricity: living.unmetElectricity,
      warmingC: living.warmingC,
      frozenWarmingC: living.frozenWarmingC,
      warmingVsFrozenC: living.warmingVsFrozenC,
      heatIncomeLossUsd: living.heatIncomeLossUsd,
      incomeAfterHeatUsd: living.incomeAfterHeatUsd,
    })
  }

  const final = years[years.length - 1]
  const met = final.displacement >= 0.98
    && final.fossilElecTwh <= final.gridTwh * 0.02
    && final.unservedTwh <= final.gridTwh * 0.01

  const warnings: string[] = []
  if (!met) {
    warnings.push(
      `Full replacement is not reached by ${assumptions.endYear}. ${Math.round(final.displacement * 100)}% of petroleum is displaced and ${final.fossilElecTwh.toFixed(0)} TWh of fossil electricity remains.`,
    )
  }
  if (final.unservedTwh > 1) {
    warnings.push(`${final.unservedTwh.toFixed(0)} TWh of electricity is unserved because existing fossil plants cannot cover the gap.`)
  }
  if (meta.supply === 'vre') {
    warnings.push(
      `${formatHours(assumptions.storageHours)} of storage is a screening reserve sized to average delivered wind and solar load. It is not an hourly reliability result.`,
    )
  } else {
    warnings.push('Firm nuclear output uses an annual capacity factor. Grid electricity takes reactor heat divided by the heat-to-electricity efficiency. Synthetic fuel takes reactor heat directly. Plant cost follows that heat, priced from the electric kilowatt at 33% efficiency. Outages are not dispatched hour by hour.')
  }

  return { meta, years, met, final, warnings }
}

function queueStarts(
  assumptions: Assumptions,
  meta: ScenarioMeta,
  year: number,
  horizon: number,
  plants: Plant[],
  pending: Pending[],
  loss: number,
): void {
  if (meta.supply === 'nuclear') {
    const need = requiredNewNuclearGw(assumptions, horizon, meta.endUse)
    const have = survivingGw(plants, pending, 'nuclear', horizon, assumptions.nuclearLife)
    const gap = Math.max(0, need - have)
    const rate = buildRate(year, assumptions.startYear, assumptions.nuclearStartGw, assumptions.nuclearDoublingYears, assumptions.nuclearMaxGw)
    const start = Math.min(gap, rate)
    if (start > 0.05) {
      const overnight = start * 1e6 * assumptions.nuclearUsdPerKw
      pending.push({
        tech: 'nuclear',
        gw: start,
        startYear: year,
        commissionYear: horizon,
        overnight,
        lead: assumptions.nuclearLead,
      })
    }
    return
  }

  const need = requiredNewVreGw(assumptions, horizon, loss, meta.endUse)
  const solarHave = survivingGw(plants, pending, 'solar', horizon, assumptions.vreLife)
  const windHave = survivingGw(plants, pending, 'wind', horizon, assumptions.vreLife)
  const solarGap = Math.max(0, need.solar - solarHave)
  const windGap = Math.max(0, need.wind - windHave)
  const totalGap = solarGap + windGap
  if (totalGap <= 0.05) return
  const rate = buildRate(year, assumptions.startYear, assumptions.vreStartGw, assumptions.vreDoublingYears, assumptions.vreMaxGw)
  const budget = Math.min(totalGap, rate)
  const solarStart = budget * (solarGap / totalGap)
  const windStart = budget - solarStart
  if (solarStart > 0.05) {
    pending.push({
      tech: 'solar',
      gw: solarStart,
      startYear: year,
      commissionYear: horizon,
      overnight: solarStart * 1e6 * assumptions.solarUsdPerKw,
      lead: assumptions.vreLead,
    })
  }
  if (windStart > 0.05) {
    pending.push({
      tech: 'wind',
      gw: windStart,
      startYear: year,
      commissionYear: horizon,
      overnight: windStart * 1e6 * assumptions.windUsdPerKw,
      lead: assumptions.vreLead,
    })
  }
}

function survivingGw(
  plants: Plant[],
  pending: Pending[],
  tech: Plant['tech'],
  horizon: number,
  pendingLife: number,
): number {
  let total = 0
  for (const plant of plants) {
    if (plant.tech === tech && horizon < plant.commissionYear + plant.life) total += plant.gw
  }
  for (const job of pending) {
    if (job.tech === tech && job.commissionYear <= horizon && horizon < job.commissionYear + pendingLife) {
      total += job.gw
    }
  }
  return total
}

function endpointNeedTwh(
  assumptions: Assumptions,
  year: number,
  supply: ScenarioMeta['supply'],
  endUse: ScenarioMeta['endUse'],
): number {
  const scale = growthFactor(assumptions.demandGrowth, year - assumptions.startYear)
  const grid = assumptions.gridTwh * scale
  const petroleum = assumptions.petroleumTwh * scale
  const fraction = desiredFraction(assumptions, year)
  const gridCharge = supply === 'nuclear' ? grid * nuclearElectricCarrier(assumptions) : grid
  return gridCharge + petroleum * carrierPerPetroleum(assumptions, supply, endUse) * fraction
}

function legacyFirmTwh(assumptions: Assumptions, year: number, supply: ScenarioMeta['supply']): number {
  const nuclearYears = supply === 'nuclear' ? assumptions.nuclearLegacyRetireYears : assumptions.nuclearPolicyRetireYears
  const nuclear = assumptions.baselineGenTwh.nuclear * remain(year, assumptions.startYear, nuclearYears)
  const vreYears = assumptions.vreLegacyRetireYears
  const wind = supply === 'nuclear'
    ? assumptions.baselineGenTwh.wind * remain(year, assumptions.startYear, vreYears)
    : 0
  const solar = supply === 'nuclear'
    ? assumptions.baselineGenTwh.solar * remain(year, assumptions.startYear, vreYears)
    : 0
  const firm = nuclear + wind + solar + assumptions.baselineGenTwh.hydro + assumptions.baselineGenTwh.other
  return supply === 'nuclear' ? firm * nuclearElectricCarrier(assumptions) : firm
}

function requiredNewNuclearGw(assumptions: Assumptions, year: number, endUse: ScenarioMeta['endUse']): number {
  const need = endpointNeedTwh(assumptions, year, 'nuclear', endUse)
  const covered = legacyFirmTwh(assumptions, year, 'nuclear')
  const shortfall = Math.max(0, need - covered)
  return shortfall * gwPerTwh(assumptions.newNuclearCf)
}

function requiredNewVreGw(
  assumptions: Assumptions,
  year: number,
  loss: number,
  endUse: ScenarioMeta['endUse'],
): { solar: number; wind: number } {
  const need = endpointNeedTwh(assumptions, year, 'vre', endUse)
  return splitVre(assumptions, year, loss, need)
}

function splitVre(assumptions: Assumptions, year: number, loss: number, needTwh: number): { solar: number; wind: number } {
  const firm = assumptions.baselineGenTwh.hydro
    + assumptions.baselineGenTwh.other
    + assumptions.baselineGenTwh.nuclear * remain(year, assumptions.startYear, assumptions.nuclearPolicyRetireYears)
  const load = Math.max(0, needTwh - firm)
  const legacyGen = (assumptions.baselineGenTwh.wind + assumptions.baselineGenTwh.solar)
    * remain(year, assumptions.startYear, assumptions.vreLegacyRetireYears)
  // Legacy wind and solar count at the energy they already produce. Only the
  // uncovered remainder is overbuilt for storage losses and curtailment.
  const newGen = Math.max(0, (load - legacyGen) * loss)
  const solarGen = newGen * assumptions.solarEnergyShare
  const windGen = newGen - solarGen
  return {
    solar: solarGen * gwPerTwh(assumptions.newSolarCf),
    wind: windGen * gwPerTwh(assumptions.newWindCf),
  }
}

function sumGw(plants: Plant[], tech: Plant['tech']): number {
  let total = 0
  for (const plant of plants) if (plant.tech === tech) total += plant.gw
  return total
}

function spendPending(pending: Pending[], year: number): number {
  let cash = 0
  for (const job of pending) {
    if (year >= job.startYear && year < job.commissionYear) cash += job.overnight / job.lead
  }
  return cash
}

function storageTarget(
  assumptions: Assumptions,
  supply: ScenarioMeta['supply'],
  clean: number,
  deliveredVre: number,
  firm: number,
  served: number,
): number {
  if (supply !== 'vre') return 0
  const usedClean = Math.min(clean, served)
  const vreUsed = Math.min(deliveredVre, Math.max(0, usedClean - Math.min(firm, usedClean)))
  const averageTw = vreUsed / HOURS_PER_YEAR
  const twh = averageTw * assumptions.storageHours
  return twh * 1000
}

function syncStorage(stores: Store[], targetGwh: number, year: number, assumptions: Assumptions): number {
  const have = stores.reduce((sum, store) => sum + store.gwh, 0)
  const gap = targetGwh - have
  if (gap <= 1) return 0
  const overnight = gap * 1e6 * assumptions.storageUsdPerKwh
  stores.push({ gwh: gap, commissionYear: year, life: assumptions.storageLife, overnight })
  return overnight
}

function syncFuel(plants: FuelPlant[], targetTw: number, year: number, assumptions: Assumptions): number {
  const have = plants.reduce((sum, plant) => sum + plant.twOut, 0)
  const gap = targetTw - have
  if (gap <= 1e-4) return 0
  const overnight = gap * 1e9 * assumptions.fuelPlantUsdPerKw
  plants.push({ twOut: gap, commissionYear: year, life: assumptions.fuelPlantLife, overnight })
  return overnight
}

function annualizedCapital(plants: Plant[], stores: Store[], fuelPlants: FuelPlant[], assumptions: Assumptions): number {
  let total = 0
  for (const plant of plants) {
    const life = plant.tech === 'nuclear' ? assumptions.nuclearLife : assumptions.vreLife
    total += plant.overnight * capitalRecoveryFactor(assumptions.discount, life)
  }
  for (const store of stores) {
    total += store.overnight * capitalRecoveryFactor(assumptions.discount, store.life)
  }
  for (const plant of fuelPlants) {
    total += plant.overnight * capitalRecoveryFactor(assumptions.discount, plant.life)
  }
  return total
}

function operatingCost(
  assumptions: Assumptions,
  capGw: Record<TechId, number>,
  coalTwh: number,
  gasTwh: number,
  stores: Store[],
): number {
  const kw = (gw: number, usdPerKw: number) => gw * 1e6 * usdPerKw
  let total = 0
  total += kw(capGw.nuclear, assumptions.nuclearOmUsdPerKwYr)
  total += kw(capGw.solar, assumptions.solarOmUsdPerKwYr)
  total += kw(capGw.wind, assumptions.windOmUsdPerKwYr)
  total += kw(capGw.hydro, assumptions.hydroOmUsdPerKwYr)
  total += kw(capGw.other, assumptions.otherOmUsdPerKwYr)
  total += coalTwh * 1e6 * assumptions.coalUsdPerMwh
  total += gasTwh * 1e6 * assumptions.gasUsdPerMwh
  const gwh = stores.reduce((sum, store) => sum + store.gwh, 0)
  total += gwh * 1e6 * assumptions.storageOmUsdPerKwhYr
  return total
}

export function simulateAll(assumptions: Assumptions): Ensemble {
  const scenarios = (['A', 'B', 'C', 'D'] as ScenarioId[]).map((id) => simulateScenario(assumptions, id))
  const byId = {
    A: scenarios[0],
    B: scenarios[1],
    C: scenarios[2],
    D: scenarios[3],
  }
  let maxGw = 0
  let maxGenTwh = 0
  let maxCumulativeCapexT = 0
  let maxCumulativeGt = 0
  let maxAnnualGt = 0
  for (const scenario of scenarios) {
    for (const snap of scenario.years) {
      const gw = TECHS.reduce((sum, tech) => sum + snap.capGw[tech] + snap.buildingGw[tech], 0)
      const gen = TECHS.reduce((sum, tech) => sum + snap.genTwh[tech], 0)
      maxGw = Math.max(maxGw, gw)
      maxGenTwh = Math.max(maxGenTwh, gen)
      maxCumulativeCapexT = Math.max(maxCumulativeCapexT, snap.cumulativeCapexT)
      maxCumulativeGt = Math.max(maxCumulativeGt, snap.cumulativeGt)
      maxAnnualGt = Math.max(maxAnnualGt, snap.emissionsGt)
    }
  }
  const opening = scenarios[0].years[0].emissionsGt
  const frozenCumulativeGt = scenarios[0].years.reduce((sum, snap) => {
    const scale = growthFactor(assumptions.demandGrowth, snap.year - assumptions.startYear)
    return sum + opening * scale
  }, 0)

  return {
    assumptions,
    scenarios,
    byId,
    maxGw: maxGw * 1.06,
    maxGenTwh: maxGenTwh * 1.06,
    maxCumulativeCapexT: maxCumulativeCapexT * 1.08,
    maxCumulativeGt: Math.max(maxCumulativeGt, frozenCumulativeGt) * 1.08,
    maxAnnualGt: maxAnnualGt * 1.08,
    frozenCumulativeGt,
    openingEmissionsGt: opening,
    runCode: runCode(assumptions),
  }
}

export function sampleYear(result: ScenarioResult, yearFloat: number): YearSnapshot {
  const first = result.years[0]
  const last = result.years[result.years.length - 1]
  const clamped = clamp(yearFloat, first.year, last.year)
  const lowerYear = Math.floor(clamped)
  const upperYear = Math.min(last.year, Math.ceil(clamped))
  const lower = result.years[lowerYear - first.year] ?? first
  const upper = result.years[upperYear - first.year] ?? lower
  const span = upper.year - lower.year
  const t = span === 0 ? 0 : (clamped - lower.year) / span
  return lerpSnapshot(lower, upper, t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpSnapshot(a: YearSnapshot, b: YearSnapshot, t: number): YearSnapshot {
  const capGw = emptyGen()
  const buildingGw = emptyGen()
  const genTwh = emptyGen()
  for (const tech of TECHS) {
    capGw[tech] = lerp(a.capGw[tech], b.capGw[tech], t)
    buildingGw[tech] = lerp(a.buildingGw[tech], b.buildingGw[tech], t)
    genTwh[tech] = lerp(a.genTwh[tech], b.genTwh[tech], t)
  }
  const fuelA = a.fuelUsdPerBbl
  const fuelB = b.fuelUsdPerBbl
  let fuel: number | null = null
  if (fuelA != null && fuelB != null) fuel = lerp(fuelA, fuelB, t)
  else fuel = fuelA ?? fuelB

  return {
    year: lerp(a.year, b.year, t),
    capGw,
    buildingGw,
    genTwh,
    storageGwh: lerp(a.storageGwh, b.storageGwh, t),
    gridTwh: lerp(a.gridTwh, b.gridTwh, t),
    petroleumTwh: lerp(a.petroleumTwh, b.petroleumTwh, t),
    synfuelTwh: lerp(a.synfuelTwh, b.synfuelTwh, t),
    fossilFuelTwh: lerp(a.fossilFuelTwh, b.fossilFuelTwh, t),
    directElecTwh: lerp(a.directElecTwh, b.directElecTwh, t),
    fuelElecTwh: lerp(a.fuelElecTwh, b.fuelElecTwh, t),
    cleanTwh: lerp(a.cleanTwh, b.cleanTwh, t),
    fossilElecTwh: lerp(a.fossilElecTwh, b.fossilElecTwh, t),
    unservedTwh: lerp(a.unservedTwh, b.unservedTwh, t),
    servedTwh: lerp(a.servedTwh, b.servedTwh, t),
    curtailTwh: lerp(a.curtailTwh, b.curtailTwh, t),
    displacement: lerp(a.displacement, b.displacement, t),
    emissionsGt: lerp(a.emissionsGt, b.emissionsGt, t),
    cumulativeGt: lerp(a.cumulativeGt, b.cumulativeGt, t),
    cashCapexT: lerp(a.cashCapexT, b.cashCapexT, t),
    cumulativeCapexT: lerp(a.cumulativeCapexT, b.cumulativeCapexT, t),
    cashStorageT: lerp(a.cashStorageT, b.cashStorageT, t),
    cashGenerationT: lerp(a.cashGenerationT, b.cashGenerationT, t),
    cashFuelT: lerp(a.cashFuelT, b.cashFuelT, t),
    systemUsdPerMwh: lerp(a.systemUsdPerMwh, b.systemUsdPerMwh, t),
    fuelUsdPerBbl: fuel,
    nameplateTw: lerp(a.nameplateTw, b.nameplateTw, t),
    energyBillUsd: lerp(a.energyBillUsd, b.energyBillUsd, t),
    energyBurden: lerp(a.energyBurden, b.energyBurden, t),
    laborHoursForEnergy: lerp(a.laborHoursForEnergy, b.laborHoursForEnergy, t),
    incomeAfterEnergyUsd: lerp(a.incomeAfterEnergyUsd, b.incomeAfterEnergyUsd, t),
    unmetElectricity: lerp(a.unmetElectricity, b.unmetElectricity, t),
    warmingC: lerp(a.warmingC, b.warmingC, t),
    frozenWarmingC: lerp(a.frozenWarmingC, b.frozenWarmingC, t),
    warmingVsFrozenC: lerp(a.warmingVsFrozenC, b.warmingVsFrozenC, t),
    heatIncomeLossUsd: lerp(a.heatIncomeLossUsd, b.heatIncomeLossUsd, t),
    incomeAfterHeatUsd: lerp(a.incomeAfterHeatUsd, b.incomeAfterHeatUsd, t),
  }
}

export function toCsv(ensemble: Ensemble): string {
  const header = [
    'scenario',
    'year',
    'nameplate_tw',
    'nuclear_gw',
    'solar_gw',
    'wind_gw',
    'hydro_gw',
    'coal_gw',
    'gas_gw',
    'storage_gwh',
    'served_twh',
    'fossil_elec_twh',
    'synfuel_twh',
    'fossil_fuel_twh',
    'displacement',
    'emissions_gt',
    'cumulative_gt',
    'cumulative_capex_trillion',
    'system_usd_per_mwh',
    'fuel_usd_per_bbl',
    'unserved_twh',
    'target_met',
    'household_energy_bill_usd',
    'household_energy_burden',
    'household_hours_for_energy',
    'income_after_energy_usd',
    'warming_c',
    'warming_vs_unchanged_c',
    'heat_income_loss_usd',
  ]
  const lines = [header.join(',')]
  for (const scenario of ensemble.scenarios) {
    for (const snap of scenario.years) {
      lines.push([
        scenario.meta.id,
        snap.year,
        snap.nameplateTw.toFixed(4),
        snap.capGw.nuclear.toFixed(2),
        snap.capGw.solar.toFixed(2),
        snap.capGw.wind.toFixed(2),
        snap.capGw.hydro.toFixed(2),
        snap.capGw.coal.toFixed(2),
        snap.capGw.gas.toFixed(2),
        snap.storageGwh.toFixed(1),
        snap.servedTwh.toFixed(2),
        snap.fossilElecTwh.toFixed(2),
        snap.synfuelTwh.toFixed(2),
        snap.fossilFuelTwh.toFixed(2),
        snap.displacement.toFixed(4),
        snap.emissionsGt.toFixed(4),
        snap.cumulativeGt.toFixed(3),
        snap.cumulativeCapexT.toFixed(3),
        snap.systemUsdPerMwh.toFixed(2),
        snap.fuelUsdPerBbl == null ? '' : snap.fuelUsdPerBbl.toFixed(2),
        snap.unservedTwh.toFixed(3),
        scenario.met ? 'yes' : 'no',
        snap.energyBillUsd.toFixed(2),
        snap.energyBurden.toFixed(4),
        snap.laborHoursForEnergy.toFixed(2),
        snap.incomeAfterEnergyUsd.toFixed(2),
        snap.warmingC.toFixed(3),
        snap.warmingVsFrozenC.toFixed(3),
        snap.heatIncomeLossUsd.toFixed(2),
      ].join(','))
    }
  }
  return lines.join('\n')
}
