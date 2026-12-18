import { useState } from 'react'
import { NUCLEAR_REFERENCE_EFFICIENCY, PRESET_LABELS, assumptionsForPreset, withGridTwh, type PresetId } from '../model/defaults'
import { toCsv } from '../model/simulate'
import { formatHours, formatTrillion, formatTw, formatTwh } from '../model/format'
import { capacityTw, capexTrillionUsd } from '../model/physics'
import type { Assumptions, Ensemble } from '../model/types'

const STORAGE_HOUR_STEP = 12
const STORAGE_HOUR_MAX = 30 * 24

export function Panel({
  assumptions,
  ensemble,
  watchSeconds,
  duration,
  shape,
  rendering,
  progress,
  onAssumptions,
  onWatchSeconds,
  onDuration,
  onShape,
  onRender,
  onClose,
}: {
  assumptions: Assumptions
  ensemble: Ensemble
  watchSeconds: number
  duration: number
  shape: ShapeId
  rendering: boolean
  progress: number
  onAssumptions: (next: Assumptions) => void
  onWatchSeconds: (seconds: number) => void
  onDuration: (seconds: number) => void
  onShape: (shape: ShapeId) => void
  onRender: () => void
  onClose: () => void
}) {
  const set = <K extends keyof Assumptions>(key: K, value: Assumptions[K]) => {
    setPreset('custom')
    onAssumptions({ ...assumptions, [key]: value })
  }
  const heatTwh = assumptions.petroleumTwh / assumptions.nuclearHeatToFuel
  const electricEquivalent = heatTwh * NUCLEAR_REFERENCE_EFFICIENCY
  const nuclearTw = capacityTw(electricEquivalent, assumptions.newNuclearCf)
  const nuclearBill = capexTrillionUsd(nuclearTw, assumptions.nuclearUsdPerKw)
  const gridHeatTwh = assumptions.gridTwh / assumptions.nuclearThermalEfficiency
  const gridTw = capacityTw(gridHeatTwh * NUCLEAR_REFERENCE_EFFICIENCY, assumptions.newNuclearCf)
  const [preset, setPreset] = useState<PresetId | 'custom'>('benchmark')

  return (
    <>
      <div className="side-head">
        <h2>The run</h2>
        <button type="button" className="ghost only-mobile" onClick={onClose}>Close</button>
      </div>

      <section className="record-block" id="record-block">
        <strong>Record a LinkedIn video</strong>
        <p className="note">The film plays this exact run, with a title and an ending, at the resolution you pick.</p>
        <div className="choice-row" role="group" aria-label="Video shape">
          {SHAPES.map((item) => (
            <button key={item.id} type="button" className={shape === item.id ? 'chip on' : 'chip'} onClick={() => onShape(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="choice-row" role="group" aria-label="Video length">
          {DURATIONS.map((seconds) => (
            <button key={seconds} type="button" className={duration === seconds ? 'chip on' : 'chip'} onClick={() => onDuration(seconds)}>
              {seconds < 20 ? `${seconds}s draft` : `${seconds}s`}
            </button>
          ))}
        </div>
        <button type="button" className="primary" onClick={onRender} disabled={rendering}>
          {rendering ? `Rendering ${Math.round(progress * 100)}%` : 'Render video'}
        </button>
        {rendering ? (
          <div className="progress" aria-hidden="true"><span style={{ width: `${progress * 100}%` }} /></div>
        ) : null}
      </section>

      <section className="group">
        <div className="group-head"><strong>Presets</strong></div>
        <div className="choice-row">
          {PRESET_LABELS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={preset === item.id ? 'chip on' : 'chip'}
              onClick={() => {
                setPreset(item.id)
                onAssumptions(assumptionsForPreset(item.id))
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="choice-row" role="group" aria-label="Playback length">
          {[20, 40, 60].map((seconds) => (
            <button key={seconds} type="button" className={watchSeconds === seconds ? 'chip on' : 'chip'} onClick={() => onWatchSeconds(seconds)}>
              Watch {seconds}s
            </button>
          ))}
        </div>
      </section>

      <section className="example">
        <p>
          Petroleum alone, made from reactor heat at {Math.round(assumptions.nuclearHeatToFuel * 100)}% of that heat, needs <strong>{formatTwh(heatTwh)}</strong> of heat.
          That is <strong>{formatTw(nuclearTw)}</strong> of nuclear and <strong>{formatTrillion(nuclearBill)}</strong> of
          generating plant, before the existing grid is counted. The grid needs <strong>{formatTwh(gridHeatTwh)}</strong> of reactor heat
          at {Math.round(assumptions.nuclearThermalEfficiency * 100)}% heat to electricity, which is <strong>{formatTw(gridTw)}</strong> of nuclear.
        </p>
      </section>

      <section className="group">
        <Slider
          label="Petroleum energy"
          value={assumptions.petroleumTwh}
          min={20000}
          max={120000}
          step={1000}
          display={twhPerYear(assumptions.petroleumTwh)}
          onChange={(value) => set('petroleumTwh', value)}
        />
        <Slider
          label="Grid electricity"
          value={assumptions.gridTwh}
          min={10000}
          max={60000}
          step={1000}
          display={twhPerYear(assumptions.gridTwh)}
          onChange={(value) => {
            setPreset('custom')
            onAssumptions(withGridTwh(assumptions, value))
          }}
        />
        <Slider label="Demand growth" value={assumptions.demandGrowth * 100} min={0} max={3} step={0.1} display={`${(assumptions.demandGrowth * 100).toFixed(1)}%/yr`} onChange={(value) => set('demandGrowth', value / 100)} />
        <Slider label="Target year" value={assumptions.targetYear} min={2040} max={2076} step={1} display={String(assumptions.targetYear)} onChange={(value) => set('targetYear', value)} />
        <Slider label="Nuclear plant" value={assumptions.nuclearUsdPerKw} min={1500} max={15000} step={100} display={`$${assumptions.nuclearUsdPerKw.toLocaleString('en-US')}/kW`} onChange={(value) => set('nuclearUsdPerKw', value)} />
        <Slider label="Nuclear construction" value={assumptions.nuclearLead} min={1} max={20} step={1} display={assumptions.nuclearLead === 1 ? '1 year' : `${assumptions.nuclearLead} years`} onChange={(value) => set('nuclearLead', value)} />
        <Slider label="Nuclear build limit" value={assumptions.nuclearMaxGw} min={50} max={1200} step={10} display={`${assumptions.nuclearMaxGw} GW/yr`} onChange={(value) => set('nuclearMaxGw', value)} />
        <Slider label="Reactor heat to electricity" value={assumptions.nuclearThermalEfficiency * 100} min={25} max={70} step={1} display={`${Math.round(assumptions.nuclearThermalEfficiency * 100)}%`} onChange={(value) => set('nuclearThermalEfficiency', value / 100)} />
        <Slider label="Reactor heat to fuel" value={assumptions.nuclearHeatToFuel * 100} min={30} max={70} step={1} display={`${Math.round(assumptions.nuclearHeatToFuel * 100)}%`} onChange={(value) => set('nuclearHeatToFuel', value / 100)} />
        <Slider label="Solar plant" value={assumptions.solarUsdPerKw} min={200} max={1200} step={10} display={`$${assumptions.solarUsdPerKw}/kW`} onChange={(value) => set('solarUsdPerKw', value)} />
        <Slider label="Wind plant" value={assumptions.windUsdPerKw} min={700} max={3500} step={50} display={`$${assumptions.windUsdPerKw.toLocaleString('en-US')}/kW`} onChange={(value) => set('windUsdPerKw', value)} />
        <Slider label="Wind and solar build limit" value={assumptions.vreMaxGw} min={400} max={8000} step={100} display={`${assumptions.vreMaxGw.toLocaleString('en-US')} GW/yr`} onChange={(value) => set('vreMaxGw', value)} />
        <Slider label="Storage" value={assumptions.storageUsdPerKwh} min={40} max={300} step={5} display={`$${assumptions.storageUsdPerKwh}/kWh`} onChange={(value) => set('storageUsdPerKwh', value)} />
        <Slider
          label="Storage reserve"
          value={assumptions.storageHours}
          min={STORAGE_HOUR_STEP}
          max={STORAGE_HOUR_MAX}
          step={STORAGE_HOUR_STEP}
          display={formatHours(assumptions.storageHours)}
          onChange={(value) => set('storageHours', value)}
        />
        <Slider label="Share through storage" value={assumptions.storageThroughput * 100} min={0} max={80} step={5} display={`${Math.round(assumptions.storageThroughput * 100)}%`} onChange={(value) => set('storageThroughput', value / 100)} />
        <Slider label="Wind and solar electricity to fuel" value={assumptions.e2f * 100} min={40} max={75} step={1} display={`${Math.round(assumptions.e2f * 100)}%`} onChange={(value) => set('e2f', value / 100)} />
        <Slider label="Share that can be electrified" value={assumptions.electrifiableShare * 100} min={40} max={90} step={1} display={`${Math.round(assumptions.electrifiableShare * 100)}%`} onChange={(value) => set('electrifiableShare', value / 100)} />
        <Slider label="Discount rate" value={assumptions.discount * 100} min={0} max={12} step={0.5} display={`${(assumptions.discount * 100).toFixed(1)}%`} onChange={(value) => set('discount', value / 100)} />
      </section>

      <section className="group">
        <div className="group-head"><strong>Household and climate</strong></div>
        <p className="note">One illustrative household, wages held at this income for 1,800 hours a year. The bill is home electricity plus this household&apos;s petroleum at the pathway price. Each degree above the starting warming adds 200 kWh of cooling. Warming is a straight line through this model&apos;s carbon, not a full climate model.</p>
        <Slider label="Household income" value={assumptions.householdIncomeUsd} min={5000} max={80000} step={1000} display={`$${assumptions.householdIncomeUsd.toLocaleString('en-US')}`} onChange={(value) => set('householdIncomeUsd', value)} />
        <Slider label="Home electricity" value={assumptions.homeElectricityMwh} min={1} max={15} step={0.5} display={`${assumptions.homeElectricityMwh.toFixed(1)} MWh/yr`} onChange={(value) => set('homeElectricityMwh', value)} />
        <Slider label="Home petroleum" value={assumptions.homePetroleumMwh} min={0} max={40} step={1} display={`${assumptions.homePetroleumMwh.toFixed(0)} MWh/yr`} onChange={(value) => set('homePetroleumMwh', value)} />
        <Slider label="Fossil fuel price" value={assumptions.fossilUsdPerBbl} min={40} max={160} step={5} display={`$${assumptions.fossilUsdPerBbl}/bbl`} onChange={(value) => set('fossilUsdPerBbl', value)} />
        <Slider label="Warming in 2026" value={assumptions.openingWarmingC} min={1} max={1.6} step={0.05} display={`${assumptions.openingWarmingC.toFixed(2)}°C`} onChange={(value) => set('openingWarmingC', value)} />
        <Slider label="Warming per 1,000 Gt" value={assumptions.tcreCPer1000Gt} min={0.3} max={0.65} step={0.05} display={`${assumptions.tcreCPer1000Gt.toFixed(2)}°C`} onChange={(value) => set('tcreCPer1000Gt', value)} />
        <Slider label="Heat income loss" value={assumptions.heatIncomeLossPerC * 100} min={0} max={3} step={0.1} display={`${(assumptions.heatIncomeLossPerC * 100).toFixed(1)}% per °C`} onChange={(value) => set('heatIncomeLossPerC', value / 100)} />
      </section>

      <section className="limit">
        <p>Illustrative global totals. The chart is an annual energy balance. Nuclear grid electricity uses reactor heat divided by the heat-to-electricity efficiency, so a higher efficiency needs less nuclear plant. Nuclear synthetic fuel is made from reactor heat. Both are priced from the electric kilowatt at 33% efficiency. Wind and solar synthetic fuel is made from electricity. Storage hours are a screening reserve, not proof the lights stay on through a still week. Sunk plants are left out of the delivered cost. The household bill and the warming line are screening arithmetic, not a forecast of income, health, or local weather. Run {ensemble.runCode}.</p>
        {ensemble.scenarios.filter((scenario) => !scenario.met).map((scenario) => (
          <p className="warn" key={scenario.meta.id}>{scenario.meta.id}: {scenario.warnings[0]}</p>
        ))}
        <button type="button" className="ghost" onClick={() => downloadCsv(ensemble)}>Download the numbers</button>
      </section>
    </>
  )
}

function twhPerYear(value: number): string {
  return `${Math.round(value).toLocaleString('en-US')} TWh/yr`
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (value: number) => void
}) {
  return (
    <label className="slider">
      <span>{label}</span>
      <strong>{display}</strong>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

export const SHAPES = [
  { id: 'portrait', label: 'Portrait 4:5', width: 1080, height: 1350 },
  { id: 'landscape', label: 'Landscape', width: 1920, height: 1080 },
  { id: 'vertical', label: 'Vertical', width: 1080, height: 1920 },
] as const

export type ShapeId = (typeof SHAPES)[number]['id']

const DURATIONS = [12, 30, 45, 60, 90]

function downloadCsv(ensemble: Ensemble) {
  const blob = new Blob([toCsv(ensemble)], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `a-better-place-${ensemble.runCode}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
