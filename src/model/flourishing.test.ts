import { describe, expect, it } from 'vitest'
import { defaultAssumptions } from './defaults'
import { householdAccount, warmingFromCarbon } from './flourishing'

const base = {
  displacement: 0,
  systemUsdPerMwh: 32,
  fuelUsdPerBbl: null,
  unservedTwh: 0,
  gridTwh: 30_000,
  cumulativeGt: 0,
  frozenCumulativeGt: 0,
}

describe('illustrative household and warming', () => {
  it('prices undisplaced petroleum at the fossil reference for every end use', () => {
    const synfuel = householdAccount(defaultAssumptions, { ...base, endUse: 'synfuel' })
    const electric = householdAccount(defaultAssumptions, { ...base, endUse: 'electrify' })
    expect(synfuel.energyBillUsd).toBeCloseTo(electric.energyBillUsd, 6)
    expect(synfuel.warmingC).toBe(defaultAssumptions.openingWarmingC)
    expect(synfuel.energyBurden).toBeGreaterThan(0)
    expect(synfuel.energyBurden).toBeLessThan(0.2)
  })

  it('moves electrified petroleum off the fuel bill and onto electricity', () => {
    const done = householdAccount(defaultAssumptions, {
      ...base,
      endUse: 'electrify',
      displacement: 1,
      fuelUsdPerBbl: 120,
    })
    const stayed = householdAccount(defaultAssumptions, { ...base, endUse: 'electrify' })
    expect(done.energyBillUsd).not.toBeCloseTo(stayed.energyBillUsd, 0)
    const barrelsLeft = (defaultAssumptions.homePetroleumMwh * (1 - defaultAssumptions.electrifiableShare)) / defaultAssumptions.mwhPerBarrel
    expect(barrelsLeft).toBeLessThan(defaultAssumptions.homePetroleumMwh / defaultAssumptions.mwhPerBarrel)
  })

  it('adds warming in proportion to cumulative carbon and compares it with unchanged emissions', () => {
    expect(warmingFromCarbon(1.3, 1000, 0.45)).toBeCloseTo(1.75, 6)
    const hotter = householdAccount(defaultAssumptions, {
      ...base,
      endUse: 'synfuel',
      cumulativeGt: 800,
      frozenCumulativeGt: 1200,
    })
    expect(hotter.warmingC).toBeGreaterThan(defaultAssumptions.openingWarmingC)
    expect(hotter.warmingVsFrozenC).toBeLessThan(0)
    expect(hotter.frozenWarmingC).toBeGreaterThan(hotter.warmingC)
  })

  it('keeps the energy bill when power is unserved and reports the shortfall', () => {
    const served = householdAccount(defaultAssumptions, { ...base, endUse: 'synfuel' })
    const short = householdAccount(defaultAssumptions, { ...base, endUse: 'synfuel', unservedTwh: 15_000 })
    expect(short.unmetElectricity).toBeCloseTo(0.5, 6)
    expect(short.energyBillUsd).toBeCloseTo(served.energyBillUsd, 6)
  })
})
