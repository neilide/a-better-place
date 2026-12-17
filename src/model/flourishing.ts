import { clamp } from './physics'
import type { Assumptions, EndUseId } from './types'

/**
 * Illustrative stage E1 household account and a TCRE warming diagnostic.
 * Wages stay at the stated income. This is not a climate emulator and not a
 * welfare score.
 */
export interface FlourishingInput {
  endUse: EndUseId
  displacement: number
  systemUsdPerMwh: number
  fuelUsdPerBbl: number | null
  unservedTwh: number
  gridTwh: number
  cumulativeGt: number
  frozenCumulativeGt: number
}

export interface FlourishingAccount {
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

export function warmingFromCarbon(openingC: number, cumulativeGt: number, tcrePer1000Gt: number): number {
  return openingC + (tcrePer1000Gt * cumulativeGt) / 1000
}

export function householdAccount(assumptions: Assumptions, input: FlourishingInput): FlourishingAccount {
  const income = Math.max(assumptions.householdIncomeUsd, 1)
  const wage = income / Math.max(assumptions.householdHours, 1)
  const servedShare = input.gridTwh > 1 ? clamp(1 - input.unservedTwh / input.gridTwh, 0, 1) : 1
  const unmetElectricity = 1 - servedShare

  const warmingC = warmingFromCarbon(assumptions.openingWarmingC, input.cumulativeGt, assumptions.tcreCPer1000Gt)
  const frozenWarmingC = warmingFromCarbon(assumptions.openingWarmingC, input.frozenCumulativeGt, assumptions.tcreCPer1000Gt)
  const degreesAboveOpening = Math.max(0, warmingC - assumptions.openingWarmingC)
  const coolingMwh = (assumptions.coolingKwhPerC / 1000) * degreesAboveOpening

  let extraElectricityMwh = 0
  let fuelChemicalMwh = assumptions.homePetroleumMwh
  if (input.endUse === 'electrify') {
    const moved = assumptions.homePetroleumMwh * input.displacement * assumptions.electrifiableShare
    extraElectricityMwh = moved * assumptions.evRatio
    fuelChemicalMwh = Math.max(0, assumptions.homePetroleumMwh - moved)
  }

  const electricityMwh = assumptions.homeElectricityMwh + extraElectricityMwh + coolingMwh
  const electricityBill = electricityMwh * input.systemUsdPerMwh

  const barrels = assumptions.mwhPerBarrel > 0 ? fuelChemicalMwh / assumptions.mwhPerBarrel : 0
  const synPrice = input.fuelUsdPerBbl ?? assumptions.fossilUsdPerBbl
  let synBarrels = 0
  let fossilBarrels = barrels
  if (input.endUse === 'synfuel') {
    synBarrels = barrels * input.displacement
    fossilBarrels = barrels * (1 - input.displacement)
  } else if (fuelChemicalMwh > 0) {
    const synMwh = assumptions.homePetroleumMwh * input.displacement * (1 - assumptions.electrifiableShare)
    const synShare = clamp(synMwh / fuelChemicalMwh, 0, 1)
    synBarrels = barrels * synShare
    fossilBarrels = barrels * (1 - synShare)
  }
  const fuelBill = synBarrels * synPrice + fossilBarrels * assumptions.fossilUsdPerBbl
  const energyBillUsd = electricityBill + fuelBill
  const heatIncomeLossUsd = income * assumptions.heatIncomeLossPerC * degreesAboveOpening

  return {
    energyBillUsd,
    energyBurden: energyBillUsd / income,
    laborHoursForEnergy: energyBillUsd / wage,
    incomeAfterEnergyUsd: income - energyBillUsd,
    unmetElectricity,
    warmingC,
    frozenWarmingC,
    warmingVsFrozenC: warmingC - frozenWarmingC,
    heatIncomeLossUsd,
    incomeAfterHeatUsd: income - energyBillUsd - heatIncomeLossUsd,
  }
}
