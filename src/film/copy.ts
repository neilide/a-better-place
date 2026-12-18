import { formatBarrel, formatDegrees, formatDegreesDelta, formatDollars, formatDollarsPerMwh, formatGt, formatHours, formatPercent, formatTrillion, formatTw, formatTwh } from '../model/format'
import type { Ensemble, MetricId, ScenarioResult, YearSnapshot } from '../model/types'

export interface ClosingCopy {
  kicker: string
  title: string
  detail: string
  missed: string
}

export function closingCopy(ensemble: Ensemble): ClosingCopy {
  const met = ensemble.scenarios.filter((scenario) => scenario.met)
  const missed = ensemble.scenarios.filter((scenario) => !scenario.met)
  const missedLine = missed.length
    ? `${missed.map((scenario) => scenario.meta.id).join(' and ')} ${missed.length === 1 ? 'is' : 'are'} still short of full replacement.`
    : 'All four pathways finish the replacement under these inputs.'

  if (met.length === 0) {
    const closest = [...ensemble.scenarios].sort((a, b) => b.final.displacement - a.final.displacement)[0]
    return {
      kicker: 'Under these inputs',
      title: 'None of the four finishes.',
      detail: `${closest.meta.film} gets the furthest, replacing ${formatPercent(closest.final.displacement)} of petroleum by ${ensemble.assumptions.endYear}.`,
      missed: 'A higher build limit, a later target, or a smaller energy service changes that.',
    }
  }

  const cheapest = [...met].sort((a, b) => a.final.systemUsdPerMwh - b.final.systemUsdPerMwh)[0]
  const cleanest = [...met].sort((a, b) => a.final.cumulativeGt - b.final.cumulativeGt)[0]
  const same = cheapest.meta.id === cleanest.meta.id
  const title = same
    ? `${cheapest.meta.film} is lowest on cost and on cumulative carbon, among the pathways that finish.`
    : `${cheapest.meta.film} has the lowest delivered cost among pathways that finish. ${cleanest.meta.film} has the lowest cumulative carbon.`
  const detail = same
    ? `${formatDollarsPerMwh(cheapest.final.systemUsdPerMwh)} and ${formatGt(cheapest.final.cumulativeGt)} cumulative.`
    : `${formatDollarsPerMwh(cheapest.final.systemUsdPerMwh)} against ${formatGt(cleanest.final.cumulativeGt)} cumulative.`

  return {
    kicker: 'Under these inputs',
    title,
    detail: `${detail} ${householdLine(met)}`,
    missed: missedLine,
  }
}

function householdLine(finished: Ensemble['scenarios']): string {
  const lightest = [...finished].sort((a, b) => a.final.energyBurden - b.final.energyBurden)[0]
  const coolest = [...finished].sort((a, b) => a.final.warmingC - b.final.warmingC)[0]
  if (!lightest || !coolest) return ''
  const bill = `${lightest.meta.film} leaves the illustrative household the smaller energy bill, ${formatPercent(lightest.final.energyBurden)} of income.`
  const climate = lightest.meta.id === coolest.meta.id
    ? `That pathway also adds the least warming in this carbon boundary, ${formatDegrees(coolest.final.warmingC)}.`
    : `${coolest.meta.film} adds the least warming in this carbon boundary, ${formatDegrees(coolest.final.warmingC)}.`
  return `${bill} ${climate}`
}

export function assumptionStamp(ensemble: Ensemble): string {
  const assumptions = ensemble.assumptions
  const growth = `${(assumptions.demandGrowth * 100).toFixed(assumptions.demandGrowth > 0 ? 1 : 0)}%/yr demand`
  const petroleum = `${Math.round(assumptions.petroleumTwh).toLocaleString('en-US')} TWh petroleum`
  const grid = `${Math.round(assumptions.gridTwh).toLocaleString('en-US')} TWh grid`
  const heat = `${Math.round(assumptions.nuclearHeatToFuel * 100)}% reactor heat to fuel`
  return `${petroleum} · ${grid} · Nuclear $${assumptions.nuclearUsdPerKw.toLocaleString('en-US')}/kW · ${heat} · Solar $${assumptions.solarUsdPerKw.toLocaleString('en-US')}/kW · ${formatHours(assumptions.storageHours)} storage · ${growth}`
}

export function buildCaption(ensemble: Ensemble, year: number): string {
  const snaps = ensemble.scenarios.map((scenario) => ({
    scenario,
    snap: scenario.years[Math.round(year) - ensemble.assumptions.startYear] ?? scenario.final,
  }))
  const best = [...snaps].sort((a, b) => b.snap.displacement - a.snap.displacement)[0]
  if (best.snap.displacement < 0.02) {
    return 'All four start on the same grid. New nuclear waits out its construction time, then the build opens up.'
  }
  return `By ${Math.round(year)}, ${best.scenario.meta.film} has replaced ${formatPercent(best.snap.displacement)} of petroleum. Capital spent there is ${formatTrillion(best.snap.cumulativeCapexT)}.`
}

export function generationTwh(snap: YearSnapshot): number {
  return Object.values(snap.genTwh).reduce((sum, value) => sum + value, 0)
}

export function metricPair(metric: MetricId, snap: YearSnapshot): { primary: string; secondary: string } {
  if (metric === 'energy') {
    return {
      primary: formatTwh(generationTwh(snap)),
      secondary: formatPercent(snap.displacement),
    }
  }
  if (metric === 'cost') {
    return {
      primary: formatDollarsPerMwh(snap.systemUsdPerMwh),
      secondary: formatTrillion(snap.cumulativeCapexT),
    }
  }
  if (metric === 'emissions') {
    return {
      primary: `${formatGt(snap.emissionsGt)}/yr`,
      secondary: formatGt(snap.cumulativeGt),
    }
  }
  if (metric === 'fuel') {
    return {
      primary: formatPercent(snap.displacement),
      secondary: formatBarrel(snap.fuelUsdPerBbl),
    }
  }
  if (metric === 'bills') {
    return {
      primary: formatPercent(snap.energyBurden),
      secondary: formatDollars(snap.energyBillUsd),
    }
  }
  if (metric === 'warming') {
    return {
      primary: formatDegrees(snap.warmingC),
      secondary: formatDegreesDelta(snap.warmingVsFrozenC),
    }
  }
  return {
    primary: formatTw(snap.nameplateTw),
    secondary: formatPercent(snap.displacement),
  }
}

export const METRIC_ORDER: MetricId[] = ['capacity', 'energy', 'cost', 'emissions', 'fuel', 'bills', 'warming']

export function metricChip(metric: MetricId): string {
  if (metric === 'energy') return 'TWh'
  if (metric === 'cost') return 'Cost'
  if (metric === 'emissions') return 'Carbon'
  if (metric === 'fuel') return 'Fuel'
  if (metric === 'bills') return 'Bills'
  if (metric === 'warming') return 'Warming'
  return 'Capacity'
}

export function metricLabel(metric: MetricId): string {
  if (metric === 'energy') return 'Electricity rate · TWh/yr'
  if (metric === 'cost') return 'Delivered cost · capital spent'
  if (metric === 'emissions') return 'Annual carbon · cumulative'
  if (metric === 'fuel') return 'Petroleum replaced · synthetic fuel'
  if (metric === 'bills') return 'Household energy bill · share of income'
  if (metric === 'warming') return 'Warming diagnostic · dashed line is unchanged emissions'
  return 'Nameplate · petroleum replaced'
}

export function metricsHeading(metrics: MetricId[]): string {
  if (metrics.length === 1) return metricLabel(metrics[0])
  return metrics.map(metricChip).join(' · ')
}

/** Plain click replaces the graph. A select-key click adds or removes one series. */
export function selectMetrics(current: MetricId[], id: MetricId, additive: boolean): MetricId[] {
  if (!additive) return [id]
  const chosen = new Set(current)
  if (chosen.has(id)) chosen.delete(id)
  else chosen.add(id)
  const next = METRIC_ORDER.filter((metric) => chosen.has(metric))
  return next.length > 0 ? next : current
}

export function rankedBy<T extends ScenarioResult>(scenarios: T[], pick: (scenario: T) => number, direction: 'min' | 'max'): T[] {
  return [...scenarios].sort((a, b) => direction === 'min' ? pick(a) - pick(b) : pick(b) - pick(a))
}
