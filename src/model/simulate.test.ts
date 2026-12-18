import { describe, expect, it } from 'vitest'
import { defaultAssumptions, withGridTwh } from './defaults'
import { carrierPerPetroleum, extraElectricityPerPetroleum, simulateAll, simulateScenario } from './simulate'
import type { Assumptions } from './types'

function withAssumptions(patch: Partial<Assumptions>): Assumptions {
  return {
    ...defaultAssumptions,
    ...patch,
    baselineGenTwh: { ...defaultAssumptions.baselineGenTwh },
    legacyCf: { ...defaultAssumptions.legacyCf },
  }
}

describe('annual scenario model', () => {
  const ensemble = simulateAll(defaultAssumptions)

  it('opens every pathway on the same 2026 balance', () => {
    for (const scenario of ensemble.scenarios) {
      const opening = scenario.years[0]
      expect(opening.year).toBe(2026)
      expect(opening.displacement).toBe(0)
      expect(opening.fossilFuelTwh).toBe(65_000)
      expect(opening.genTwh.coal + opening.genTwh.gas + opening.cleanTwh).toBeCloseTo(30_000, 6)
      expect(opening.unservedTwh).toBeCloseTo(0, 6)
      expect(opening.fossilElecTwh).toBeCloseTo(17_100, 6)
      expect(ensemble.maxGenTwh).toBeGreaterThan(30_000)
      expect(opening.capGw.nuclear).toBeCloseTo(ensemble.byId.A.years[0].capGw.nuclear, 6)
    }
  })

  it('keeps served electricity equal to the grid, electrification, and fuel plants', () => {
    for (const scenario of ensemble.scenarios) {
      for (const snap of scenario.years) {
        expect(snap.servedTwh).toBeCloseTo(snap.gridTwh - snap.unservedTwh + snap.directElecTwh + snap.fuelElecTwh, 4)
        expect(snap.displacement).toBeGreaterThanOrEqual(-1e-9)
        expect(snap.displacement).toBeLessThanOrEqual(1 + 1e-9)
        expect(snap.cumulativeCapexT).toBeGreaterThanOrEqual(-1e-9)
        for (const value of Object.values(snap.capGw)) expect(value).toBeGreaterThanOrEqual(-1e-6)
      }
    }
  })

  it('opens every pathway on the same household bill and warms less than unchanged emissions', () => {
    const openingBills = ensemble.scenarios.map((scenario) => scenario.years[0].energyBillUsd)
    expect(openingBills[1]).toBeCloseTo(openingBills[0], 4)
    expect(openingBills[2]).toBeCloseTo(openingBills[0], 4)
    expect(openingBills[3]).toBeCloseTo(openingBills[0], 4)
    const last = ensemble.byId.D.years.at(-1)
    expect(last).toBeDefined()
    if (!last) return
    expect(last.warmingC).toBeGreaterThan(defaultAssumptions.openingWarmingC)
    expect(last.warmingVsFrozenC).toBeLessThan(0)
    expect(last.energyBurden).toBeGreaterThan(0)
  })

  it('scales the opening balance with the TWh sliders', () => {
    const petroleum = withAssumptions({ petroleumTwh: 40_000 })
    const grid = withGridTwh(withAssumptions({}), 45_000)
    const oil = simulateScenario(petroleum, 'A').years[0]
    const electric = simulateScenario(grid, 'A').years[0]
    expect(oil.fossilFuelTwh).toBe(40_000)
    expect(oil.gridTwh).toBe(30_000)
    expect(electric.gridTwh).toBe(45_000)
    expect(electric.unservedTwh).toBeCloseTo(0, 6)
    expect(electric.genTwh.coal + electric.genTwh.gas + electric.cleanTwh).toBeCloseTo(45_000, 6)
    expect(electric.fossilElecTwh).toBeCloseTo(17_100 * 1.5, 6)
  })

  it('commissions nuclear on a 1-year lead and waits out a 20-year lead', () => {
    const fast = simulateScenario(withAssumptions({ nuclearLead: 1 }), 'A')
    const slow = simulateScenario(withAssumptions({ nuclearLead: 20 }), 'A')
    expect(fast.years[0].buildingGw.nuclear).toBeGreaterThan(10)
    expect(fast.years[1].genTwh.nuclear - fast.years[0].genTwh.nuclear).toBeGreaterThan(50)
    expect(slow.years[19].genTwh.nuclear).toBeLessThan(slow.years[0].genTwh.nuclear)
    expect(slow.years[20].genTwh.nuclear - slow.years[19].genTwh.nuclear).toBeGreaterThan(50)
  })

  it('does not commission nuclear before its lead time', () => {
    const nuclear = ensemble.byId.A
    const lead = defaultAssumptions.nuclearLead
    const stepBefore = nuclear.years[lead - 1].genTwh.nuclear - nuclear.years[lead - 2].genTwh.nuclear
    const stepAt = nuclear.years[lead].genTwh.nuclear - nuclear.years[lead - 1].genTwh.nuclear
    expect(nuclear.years[0].buildingGw.nuclear).toBeGreaterThan(10)
    expect(stepBefore).toBeLessThan(0)
    expect(stepAt).toBeGreaterThan(50)
  })

  it('builds nuclear for the fuel pathway and solar for the wind-and-solar pathway', () => {
    const nuclearFuels = ensemble.byId.A.final
    const nuclearElectric = ensemble.byId.C.final
    const solarFuels = ensemble.byId.B.final
    expect(nuclearFuels.capGw.nuclear).toBeGreaterThan(nuclearElectric.capGw.nuclear)
    expect(solarFuels.capGw.solar).toBeGreaterThan(ensemble.byId.A.final.capGw.solar + 1_000)
    expect(extraElectricityPerPetroleum(defaultAssumptions, 'synfuel')).toBeGreaterThan(
      extraElectricityPerPetroleum(defaultAssumptions, 'electrify'),
    )
  })

  it('makes nuclear synthetic fuel from reactor heat and keeps wind and solar on electricity', () => {
    expect(carrierPerPetroleum(defaultAssumptions, 'nuclear', 'synfuel')).toBeCloseTo(0.33 / 0.5, 6)
    expect(carrierPerPetroleum(defaultAssumptions, 'vre', 'synfuel')).toBeCloseTo(1 / 0.6, 6)
    expect(carrierPerPetroleum(defaultAssumptions, 'nuclear', 'synfuel')).toBeLessThan(
      carrierPerPetroleum(defaultAssumptions, 'vre', 'synfuel'),
    )
    const hotter = withAssumptions({ nuclearThermalEfficiency: 0.7 })
    expect(carrierPerPetroleum(hotter, 'nuclear', 'synfuel')).toBeCloseTo(0.33 / 0.5, 6)
    const efficient = simulateAll(hotter)
    expect(efficient.byId.A.final.capGw.nuclear).toBeLessThan(ensemble.byId.A.final.capGw.nuclear)
    expect(efficient.byId.A.final.cumulativeCapexT).toBeLessThan(ensemble.byId.A.final.cumulativeCapexT)
    expect(efficient.byId.A.final.energyBillUsd).toBeLessThan(ensemble.byId.A.final.energyBillUsd)
    expect(efficient.byId.C.final.cumulativeCapexT).toBeLessThan(ensemble.byId.C.final.cumulativeCapexT)
    expect(efficient.byId.B.final.cumulativeCapexT).toBeCloseTo(ensemble.byId.B.final.cumulativeCapexT, 6)
    expect(efficient.byId.B.final.fuelUsdPerBbl).toBeCloseTo(ensemble.byId.B.final.fuelUsdPerBbl ?? 0, 6)
    const nuclear = ensemble.byId.A.final.fuelUsdPerBbl
    const solar = ensemble.byId.B.final.fuelUsdPerBbl
    expect(nuclear).not.toBeNull()
    expect(solar).not.toBeNull()
    expect(nuclear ?? 0).toBeGreaterThan(20)
    expect(nuclear ?? 0).toBeLessThan(80)
    expect(solar ?? 0).toBeGreaterThan(nuclear ?? 0)
  })

  it('can finish when construction throughput is ample', () => {
    const fast = simulateScenario(withAssumptions({
      nuclearStartGw: 400,
      nuclearMaxGw: 2_000,
      nuclearDoublingYears: 2,
      vreStartGw: 4_000,
      vreMaxGw: 12_000,
    }), 'C')
    expect(fast.met).toBe(true)
    expect(fast.final.fossilElecTwh).toBeLessThan(100)
    expect(fast.final.displacement).toBeGreaterThan(0.98)
  })

  it('keeps cumulative capital from falling', () => {
    for (const scenario of ensemble.scenarios) {
      for (let i = 1; i < scenario.years.length; i += 1) {
        expect(scenario.years[i].cumulativeCapexT).toBeGreaterThanOrEqual(scenario.years[i - 1].cumulativeCapexT - 1e-6)
        expect(scenario.years[i].cumulativeGt).toBeGreaterThanOrEqual(scenario.years[i - 1].cumulativeGt - 1e-6)
      }
    }
  })

})
