import { formatBarrel, formatDegrees, formatDegreesDelta, formatDollars, formatDollarsPerMwh, formatGt, formatPercent, formatTrillion, formatTw } from '../model/format'
import { sampleYear } from '../model/simulate'
import type { Ensemble } from '../model/types'

export function Readout({ ensemble, year }: { ensemble: Ensemble; year: number }) {
  const shown = Math.round(year)
  return (
    <section className="readout" aria-label={`Results in ${shown}`}>
      <h2>{shown}</h2>
      <div className="readout-grid">
        {ensemble.scenarios.map((scenario) => {
          const snap = sampleYear(scenario, year)
          const short = !scenario.met && shown === ensemble.assumptions.endYear
          return (
            <article key={scenario.meta.id}>
              <h3>
                <span>{scenario.meta.id}</span>
                {scenario.meta.film}
                {short ? <em>Short</em> : null}
              </h3>
              <p>{formatTw(snap.nameplateTw)} nameplate · {formatDollarsPerMwh(snap.systemUsdPerMwh)}</p>
              <p>{formatPercent(snap.displacement)} of petroleum replaced · {formatGt(snap.emissionsGt)}/yr</p>
              <p>{formatTrillion(snap.cumulativeCapexT)} spent · {formatGt(snap.cumulativeGt)} cumulative</p>
              <p>Household bill {formatDollars(snap.energyBillUsd)} · {formatPercent(snap.energyBurden)} of income</p>
              <p>{formatDegrees(snap.warmingC)} warming · {formatDegreesDelta(snap.warmingVsFrozenC)} vs unchanged</p>
              {snap.heatIncomeLossUsd > 1 ? <p>Heat hypothesis {formatDollars(snap.heatIncomeLossUsd)} off income</p> : null}
              {snap.unmetElectricity > 0.01 ? <p>{formatPercent(snap.unmetElectricity)} of electricity unserved</p> : null}
              {snap.fuelUsdPerBbl != null ? <p>Synthetic fuel {formatBarrel(snap.fuelUsdPerBbl)}</p> : null}
            </article>
          )
        })}
      </div>
    </section>
  )
}
