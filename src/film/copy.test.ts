import { describe, expect, it } from 'vitest'
import { defaultAssumptions } from '../model/defaults'
import { simulateAll, simulateScenario } from '../model/simulate'
import type { Assumptions } from '../model/types'
import { closingCopy, metricLabel, metricPair, selectMetrics } from './copy'

describe('rate copy', () => {
  it('states electricity as a TWh per year rate', () => {
    const opening = simulateAll(defaultAssumptions).byId.A.years[0]
    const pair = metricPair('energy', opening)
    expect(metricLabel('energy')).toContain('TWh/yr')
    expect(pair.primary).toBe('30,000 TWh')
    expect(pair.secondary).toBe('0%')
  })
})

describe('metric selection', () => {
  it('adds a series with the select key and keeps chip order', () => {
    expect(selectMetrics(['capacity'], 'energy', true)).toEqual(['capacity', 'energy'])
    expect(selectMetrics(['energy'], 'capacity', true)).toEqual(['capacity', 'energy'])
    expect(selectMetrics(['capacity', 'energy', 'fuel'], 'cost', true)).toEqual(['capacity', 'energy', 'cost', 'fuel'])
  })

  it('removes a series with the select key and keeps the last one', () => {
    expect(selectMetrics(['capacity', 'cost'], 'capacity', true)).toEqual(['cost'])
    expect(selectMetrics(['fuel'], 'fuel', true)).toEqual(['fuel'])
  })

  it('replaces the graph on a plain click', () => {
    expect(selectMetrics(['capacity', 'energy'], 'emissions', false)).toEqual(['emissions'])
  })
})

describe('closing copy', () => {
  it('does not crown a pathway that misses the target', () => {
    const tight: Assumptions = {
      ...defaultAssumptions,
      baselineGenTwh: { ...defaultAssumptions.baselineGenTwh },
      legacyCf: { ...defaultAssumptions.legacyCf },
      nuclearStartGw: 2,
      nuclearMaxGw: 15,
      nuclearDoublingYears: 20,
      vreStartGw: 20,
      vreMaxGw: 40,
    }
    const ensemble = simulateAll(tight)
    expect(ensemble.scenarios.some((scenario) => !scenario.met)).toBe(true)
    const copy = closingCopy(ensemble)
    for (const scenario of ensemble.scenarios) {
      if (!scenario.met) {
        expect(copy.title.includes('lowest delivered cost') && copy.title.startsWith(scenario.meta.film)).toBe(false)
      }
    }
    if (ensemble.scenarios.every((scenario) => !scenario.met)) {
      expect(copy.title).toContain('None of the four')
    }
  })

  it('talks about cost only for pathways that finish', () => {
    const fast = {
      ...defaultAssumptions,
      baselineGenTwh: { ...defaultAssumptions.baselineGenTwh },
      legacyCf: { ...defaultAssumptions.legacyCf },
      nuclearStartGw: 500,
      nuclearMaxGw: 2_000,
      vreStartGw: 5_000,
      vreMaxGw: 12_000,
    }
    const finished = simulateScenario(fast, 'C')
    expect(finished.met).toBe(true)
    const ensemble = simulateAll(fast)
    const copy = closingCopy(ensemble)
    const cheapestFinisher = ensemble.scenarios.filter((scenario) => scenario.met)
      .sort((a, b) => a.final.systemUsdPerMwh - b.final.systemUsdPerMwh)[0]
    if (cheapestFinisher) expect(copy.title).toContain(cheapestFinisher.meta.film)
    expect(copy.title.toLowerCase()).not.toContain('humanity')
    expect(copy.detail.toLowerCase()).not.toContain('best for')
  })
})
