import { assumptionStamp, buildCaption, closingCopy, metricChip, metricPair, metricsHeading } from './copy'
import { TECH_DRAW, ink } from './theme'
import { formatDollarsPerMwh, formatGt, formatTrillion, formatTwh } from '../model/format'
import { sampleYear } from '../model/simulate'
import type { Ensemble, MetricId, ScenarioId, ScenarioResult, YearSnapshot } from '../model/types'

export type FocusId = ScenarioId | 'all'
export type FrameMode = 'stage' | 'film'

export interface FrameInput {
  ensemble: Ensemble
  year: number
  mode: FrameMode
  filmProgress: number
  filmDuration: number
  focus: FocusId
  metric: MetricId[]
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

const SCENES = [
  { id: 'open', end: 0.1 },
  { id: 'baseline', end: 0.2 },
  { id: 'paths', end: 0.3 },
  { id: 'build', end: 0.72 },
  { id: 'money', end: 0.84 },
  { id: 'climate', end: 0.93 },
  { id: 'close', end: 1 },
] as const

type SceneId = (typeof SCENES)[number]['id']

export function drawFrame(ctx: CanvasRenderingContext2D, input: FrameInput): void {
  const { width, height } = ctx.canvas
  paintPaper(ctx, width, height)
  const scene = input.mode === 'stage' ? { id: 'build' as const, local: 1 } : sceneAt(input.filmProgress)
  const alpha = input.mode === 'stage' ? 1 : fadeIn(scene.local)
  ctx.save()
  ctx.globalAlpha = alpha
  if (scene.id === 'open') paintOpen(ctx, width, height, scene.local)
  else if (scene.id === 'baseline') paintBaseline(ctx, width, height, input, scene.local)
  else if (scene.id === 'paths') paintPaths(ctx, width, height, scene.local)
  else if (scene.id === 'build') {
    const year = input.mode === 'stage'
      ? input.year
      : input.ensemble.assumptions.startYear
        + scene.local * (input.ensemble.assumptions.endYear - input.ensemble.assumptions.startYear)
    const metrics = input.metric.length > 0 ? input.metric : ['capacity' as const]
    paintBuild(ctx, width, height, input.ensemble, year, input.focus, metrics)
  } else if (scene.id === 'money') paintMoney(ctx, width, height, input, scene.local)
  else if (scene.id === 'climate') paintClimate(ctx, width, height, input, scene.local)
  else paintClose(ctx, width, height, input, scene.local)
  ctx.restore()
  paintStamp(ctx, width, height, input.ensemble.runCode)
}

function sceneAt(progress: number): { id: SceneId; local: number } {
  let start = 0
  for (const scene of SCENES) {
    if (progress <= scene.end || scene.id === 'close') {
      const span = scene.end - start
      return { id: scene.id, local: span <= 0 ? 1 : clamp((progress - start) / span, 0, 1) }
    }
    start = scene.end
  }
  return { id: 'close', local: 1 }
}

function paintPaper(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = ink.paper
  ctx.fillRect(0, 0, w, h)
  const glow = ctx.createRadialGradient(w * 0.15, h * 0.08, 0, w * 0.2, h * 0.1, w * 0.7)
  glow.addColorStop(0, 'rgba(14, 110, 104, 0.09)')
  glow.addColorStop(1, 'rgba(14, 110, 104, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  const warm = ctx.createRadialGradient(w * 0.9, h * 0.95, 0, w * 0.8, h, w * 0.55)
  warm.addColorStop(0, 'rgba(197, 106, 18, 0.08)')
  warm.addColorStop(1, 'rgba(197, 106, 18, 0)')
  ctx.fillStyle = warm
  ctx.fillRect(0, 0, w, h)
}

function paintStamp(ctx: CanvasRenderingContext2D, w: number, h: number, code: string): void {
  const size = Math.max(11, w * 0.018)
  setFont(ctx, size, 'sans', 560)
  ctx.fillStyle = ink.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'top'
  ctx.fillText('ILLUSTRATIVE', w - w * 0.05, h * 0.028)
  ctx.textAlign = 'left'
  ctx.fillText(code.toUpperCase(), w * 0.05, h * 0.028)
}

function paintOpen(ctx: CanvasRenderingContext2D, w: number, h: number, local: number): void {
  const wide = w > h * 1.15
  const left = w * (wide ? 0.08 : 0.07)
  const top = h * (wide ? 0.18 : 0.16)
  eyebrow(ctx, 'A BETTER PLACE', left, top, w)
  const display = Math.min(w * (wide ? 0.11 : 0.16), h * 0.16)
  setFont(ctx, display, 'display', 560, true)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText('Four', left, top + display * 0.55)
  ctx.fillText('futures.', left, top + display * 1.55)
  const ruleW = (wide ? w * 0.28 : w * 0.42) * ease(local)
  ctx.fillStyle = ink.teal
  ctx.fillRect(left, top + display * 2.75, Math.max(2, ruleW), Math.max(3, display * 0.045))
  setFont(ctx, display * 0.28, 'sans', 500)
  ctx.fillStyle = ink.ink
  const subY = top + display * 3.05
  wrapText(ctx, '2026 — 2076. The same energy services, the same starting grid, four ways to rebuild it.', left, subY, wide ? w * 0.42 : w * 0.78, display * 0.34, 1.25)

  const ids = ['A', 'B', 'C', 'D'] as const
  const names = ['Nuclear · Fuels', 'Wind & solar · Fuels', 'Nuclear · Electric', 'Wind & solar · Electric']
  const baseY = h * (wide ? 0.72 : 0.78)
  names.forEach((name, index) => {
    const delay = index * 0.12
    const appear = clamp((local - delay) / 0.4, 0, 1)
    ctx.save()
    ctx.globalAlpha *= appear
    const y = baseY + index * display * 0.42
    const x = wide ? w * 0.58 : left
    setFont(ctx, display * 0.22, 'sans', 650)
    ctx.fillStyle = ink.teal
    ctx.textBaseline = 'top'
    ctx.fillText(ids[index], x, y)
    setFont(ctx, display * 0.22, 'sans', 500)
    ctx.fillStyle = ink.ink
    ctx.fillText(name, x + display * 0.45, y)
    ctx.restore()
  })
}

function paintBaseline(ctx: CanvasRenderingContext2D, w: number, h: number, input: FrameInput, local: number): void {
  const opening = input.ensemble.scenarios[0].years[0]
  const left = w * 0.07
  const count = ease(local)
  eyebrow(ctx, 'THE STARTING YEAR', left, h * 0.1, w)
  const figures = [
    { value: formatTwh(opening.gridTwh * count), label: 'Electricity already on the grid' },
    { value: formatTwh(opening.petroleumTwh * count), label: 'Petroleum energy to replace' },
    { value: formatGt(opening.emissionsGt * count), label: 'Carbon dioxide this year, this boundary' },
  ]
  const wide = w > h * 1.15
  figures.forEach((figure, index) => {
    const x = wide ? left + (index % 3) * w * 0.3 : left
    const y = wide ? h * 0.22 : h * 0.18 + index * h * 0.16
    setFont(ctx, Math.min(w * 0.07, h * 0.07), 'display', 560, true)
    ctx.fillStyle = ink.ink
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(figure.value, x, y)
    setFont(ctx, Math.max(14, w * 0.022), 'sans', 500)
    ctx.fillStyle = ink.muted
    ctx.fillText(figure.label, x, y + Math.min(w * 0.07, h * 0.07) * 1.05)
  })

  const bar: Box = wide
    ? { x: left, y: h * 0.48, w: w * 0.86, h: h * 0.28 }
    : { x: left, y: h * 0.66, w: w * 0.86, h: h * 0.2 }
  setFont(ctx, Math.max(13, w * 0.02), 'sans', 560)
  ctx.fillStyle = ink.muted
  ctx.fillText('ELECTRICITY MIX', bar.x, bar.y)
  drawMixBar(ctx, { x: bar.x, y: bar.y + bar.h * 0.22, w: bar.w, h: Math.max(28, bar.h * 0.28) }, opening, count)
  drawLegend(ctx, bar.x, bar.y + bar.h * 0.62, bar.w, Math.max(13, w * 0.018))
}

function paintPaths(ctx: CanvasRenderingContext2D, w: number, h: number, local: number): void {
  const left = w * 0.07
  eyebrow(ctx, 'FOUR PATHWAYS', left, h * 0.09, w)
  setFont(ctx, Math.min(w * 0.055, h * 0.05), 'display', 560, true)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText('No pathway is assumed to win.', left, h * 0.15)
  const rows = [
    ['A', 'Firm nuclear', 'Keep liquid fuels, and make them from electricity.'],
    ['B', 'Wind and solar', 'The same fuels, firmed with a storage reserve.'],
    ['C', 'Firm nuclear', 'Electrify what can be electrified. Synthesize the rest.'],
    ['D', 'Wind and solar', 'The same electrification, on a wind and solar grid.'],
  ]
  rows.forEach((row, index) => {
    const appear = clamp((local - index * 0.1) / 0.45, 0, 1)
    ctx.save()
    ctx.globalAlpha *= appear
    const y = h * 0.28 + index * h * 0.15
    roundRect(ctx, left, y, w * 0.86, h * 0.13, 18)
    ctx.fillStyle = ink.paperRaised
    ctx.fill()
    setFont(ctx, Math.min(w * 0.05, h * 0.045), 'display', 560, true)
    ctx.fillStyle = ink.teal
    ctx.textBaseline = 'middle'
    ctx.fillText(row[0], left + w * 0.04, y + h * 0.065)
    setFont(ctx, Math.max(16, w * 0.028), 'sans', 640)
    ctx.fillStyle = ink.ink
    ctx.fillText(row[1], left + w * 0.14, y + h * 0.042)
    setFont(ctx, Math.max(14, w * 0.022), 'sans', 450)
    ctx.fillStyle = ink.muted
    ctx.fillText(row[2], left + w * 0.14, y + h * 0.088)
    ctx.restore()
  })
}

function paintBuild(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ensemble: Ensemble,
  year: number,
  focus: FocusId,
  metrics: MetricId[],
): void {
  const wide = w > h * 1.15
  const padX = w * 0.05
  eyebrow(ctx, 'A BETTER PLACE', padX, h * 0.055, w)
  const yearSize = Math.min(w * (wide ? 0.07 : 0.12), h * 0.09)
  setFont(ctx, yearSize, 'display', 560, true)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(String(Math.round(year)), padX, h * 0.085)
  setFont(ctx, Math.max(12, w * 0.018), 'sans', 500)
  ctx.fillStyle = ink.muted
  ctx.textAlign = 'right'
  const heading = metricsHeading(metrics)
  fitText(ctx, heading, wide ? w * 0.28 : w * 0.55, Math.max(12, w * 0.018), 'sans', 500)
  ctx.fillText(heading, w * (wide ? 0.36 : 0.95), h * 0.058)
  ctx.textAlign = 'left'
  drawYearTicks(ctx, padX, h * 0.085 + yearSize * 1.15, wide ? w * 0.32 : w * 0.9, year, ensemble)

  const grid: Box = wide
    ? { x: w * 0.4, y: h * 0.08, w: w * 0.55, h: h * 0.78 }
    : { x: padX, y: h * 0.24, w: w - padX * 2, h: h * 0.52 }
  const maxCost = maxOver(ensemble, (snap) => snap.systemUsdPerMwh)
  const shown = focus === 'all' ? ensemble.scenarios : ensemble.scenarios.filter((scenario) => scenario.meta.id === focus)
  const boxes = focus === 'all'
    ? gridBoxes(grid, 2, 2, Math.max(8, w * 0.012))
    : [grid]
  shown.forEach((scenario, index) => {
    drawScenarioCard(ctx, boxes[index], scenario, ensemble, year, metrics, maxCost, focus !== 'all')
  })

  const caption = buildCaption(ensemble, year)
  setFont(ctx, Math.max(13, w * (wide ? 0.016 : 0.022)), 'sans', 450)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const captionBox = wide
    ? { x: padX, y: h * 0.46, w: w * 0.32 }
    : { x: padX, y: h * 0.88, w: w - padX * 2 }
  wrapText(ctx, caption, captionBox.x, captionBox.y, captionBox.w, Math.max(15, w * 0.021), 1.35)
  if (metrics.some((metric) => metric === 'capacity' || metric === 'energy')) {
    if (wide) drawLegend(ctx, padX, h * 0.76, w * 0.32, Math.max(12, w * 0.012))
    else drawLegend(ctx, padX, h * 0.785, w - padX * 2, Math.max(11, w * 0.016))
  }
}

function paintMoney(ctx: CanvasRenderingContext2D, w: number, h: number, input: FrameInput, local: number): void {
  const left = w * 0.07
  eyebrow(ctx, 'CAPITAL AND COST', left, h * 0.08, w)
  setFont(ctx, Math.min(w * 0.05, h * 0.05), 'display', 560, true)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const end = input.ensemble.assumptions.endYear
  wrapText(ctx, `Money spent by ${end}, and the going-forward cost of electricity that year.`, left, h * 0.13, w * 0.86, Math.min(w * 0.04, h * 0.038), 1.25)
  const maxCapex = Math.max(1, input.ensemble.maxCumulativeCapexT)
  const reveal = ease(local)
  input.ensemble.scenarios.forEach((scenario, index) => {
    const y = h * 0.3 + index * h * 0.14
    drawMoneyRow(ctx, left, y, w * 0.86, h * 0.11, scenario, maxCapex, reveal)
  })
  setFont(ctx, Math.max(13, w * 0.02), 'sans', 450)
  ctx.fillStyle = ink.muted
  wrapText(ctx, 'Capital is real overnight spend, including storage and plant replacement. The $/MWh figure annualizes new plants and leaves sunk plants out.', left, h * 0.88, w * 0.86, Math.max(14, w * 0.02), 1.3)
}

function paintClimate(ctx: CanvasRenderingContext2D, w: number, h: number, input: FrameInput, local: number): void {
  const left = w * 0.07
  eyebrow(ctx, 'CARBON IN THIS BOUNDARY', left, h * 0.08, w)
  setFont(ctx, Math.min(w * 0.048, h * 0.046), 'display', 560, true)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const end = input.ensemble.assumptions.endYear
  ctx.fillText(`Cumulative, 2026–${end}.`, left, h * 0.14)
  const rows = [
    { label: 'Unchanged', value: input.ensemble.frozenCumulativeGt, ghost: true },
    ...input.ensemble.scenarios.map((scenario) => ({
      label: `${scenario.meta.id}  ${scenario.meta.film}`,
      value: scenario.final.cumulativeGt,
      ghost: false,
    })),
  ]
  const max = Math.max(...rows.map((row) => row.value), 1)
  const reveal = ease(local)
  rows.forEach((row, index) => {
    const y = h * 0.26 + index * h * 0.11
    setFont(ctx, Math.max(14, w * 0.024), 'sans', 560)
    ctx.fillStyle = row.ghost ? ink.muted : ink.ink
    ctx.textAlign = 'left'
    ctx.textBaseline = 'bottom'
    ctx.fillText(row.label, left, y)
    const barW = (w * 0.62) * (row.value / max) * reveal
    roundRect(ctx, left, y + 8, Math.max(2, barW), Math.max(14, h * 0.028), 7)
    ctx.fillStyle = row.ghost ? 'rgba(62, 58, 52, 0.28)' : ink.teal
    ctx.fill()
    ctx.textAlign = 'right'
    ctx.textBaseline = 'bottom'
    ctx.fillStyle = ink.ink
    ctx.fillText(formatGt(row.value * reveal), left + w * 0.86, y)
    ctx.textAlign = 'left'
  })
  setFont(ctx, Math.max(13, w * 0.02), 'sans', 450)
  ctx.fillStyle = ink.muted
  wrapText(ctx, 'Grid electricity and petroleum. Synthetic-fuel carbon is taken from the air and is already inside the electricity-to-fuel factor.', left, h * 0.86, w * 0.86, Math.max(14, w * 0.02), 1.3)
}

function paintClose(ctx: CanvasRenderingContext2D, w: number, h: number, input: FrameInput, local: number): void {
  const copy = closingCopy(input.ensemble)
  const left = w * 0.07
  eyebrow(ctx, copy.kicker.toUpperCase(), left, h * 0.12, w)
  setFont(ctx, Math.min(w * 0.048, h * 0.046), 'display', 560, true)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const titleH = wrapText(ctx, copy.title, left, h * 0.18, w * 0.86, Math.min(w * 0.048, h * 0.046), 1.18, 'display', 560, true)
  setFont(ctx, Math.max(16, w * 0.028), 'sans', 500)
  ctx.fillStyle = ink.ink
  const detailY = h * 0.18 + titleH + h * 0.03
  const detailH = wrapText(ctx, copy.detail, left, detailY, w * 0.86, Math.max(16, w * 0.028), 1.3)
  ctx.fillStyle = ink.coral
  wrapText(ctx, copy.missed, left, detailY + detailH + h * 0.02, w * 0.86, Math.max(16, w * 0.026), 1.3)

  const stampY = h * 0.72
  ctx.globalAlpha = ease(local)
  setFont(ctx, Math.max(14, w * 0.022), 'sans', 500)
  ctx.fillStyle = ink.muted
  wrapText(ctx, assumptionStamp(input.ensemble), left, stampY, w * 0.86, Math.max(14, w * 0.022), 1.35)
  setFont(ctx, Math.max(13, w * 0.02), 'sans', 450)
  wrapText(ctx, 'Change a cost, a build limit, or the storage reserve, and this ending can change. Run ' + input.ensemble.runCode + '.', left, stampY + h * 0.1, w * 0.86, Math.max(14, w * 0.02), 1.35)
  ctx.globalAlpha = 1
}

function drawScenarioCard(
  ctx: CanvasRenderingContext2D,
  box: Box,
  scenario: ScenarioResult,
  ensemble: Ensemble,
  year: number,
  metrics: MetricId[],
  maxCost: number,
  hero: boolean,
): void {
  roundRect(ctx, box.x, box.y, box.w, box.h, Math.min(22, box.w * 0.04))
  ctx.fillStyle = ink.paperRaised
  ctx.fill()
  const snap = sampleYear(scenario, year)
  const pad = box.w * 0.06
  setFont(ctx, Math.max(12, box.w * (hero ? 0.045 : 0.07)), 'sans', 650)
  ctx.fillStyle = ink.teal
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const idWidth = ctx.measureText(scenario.meta.id).width
  ctx.fillText(scenario.meta.id, box.x + pad, box.y + pad)
  const nameX = box.x + pad + idWidth + pad * 0.7
  fitText(ctx, scenario.meta.film, box.w - (nameX - box.x) - pad, Math.max(11, box.w * (hero ? 0.035 : 0.052)), 'sans', 560)
  ctx.fillStyle = ink.ink
  ctx.fillText(scenario.meta.film, nameX, box.y + pad)

  const several = metrics.length > 1
  const chart: Box = {
    x: box.x + pad,
    y: box.y + box.h * (hero ? 0.16 : 0.2),
    w: box.w - pad * 2,
    h: box.h * (several ? (hero ? 0.78 : 0.74) : (hero ? 0.5 : 0.46)),
  }
  const reveal = (year - ensemble.assumptions.startYear) / (ensemble.assumptions.endYear - ensemble.assumptions.startYear)
  const gap = several ? Math.max(4, chart.h * 0.03) : 0
  const bandH = (chart.h - gap * (metrics.length - 1)) / metrics.length
  metrics.forEach((metric, index) => {
    const band: Box = {
      x: chart.x,
      y: chart.y + index * (bandH + gap),
      w: chart.w,
      h: bandH,
    }
    drawMetric(ctx, band, scenario, ensemble, reveal, metric, maxCost)
    const pair = metricPair(metric, snap)
    const edged = metric === 'cost' || metric === 'bills' || metric === 'warming'
    if (edged) paintChartEdge(ctx, band, `${pair.primary} · ${pair.secondary}`)
    if (several) paintBandTag(ctx, band, metricChip(metric), edged ? '' : pair.primary, edged)
  })

  if (!several) {
    const pair = metricPair(metrics[0], snap)
    const numberSize = Math.max(16, box.w * (hero ? 0.07 : 0.09))
    fitText(ctx, pair.primary, box.w * 0.58, numberSize, 'sans', 620)
    ctx.fillStyle = ink.ink
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(pair.primary, box.x + pad, box.y + box.h - pad * 1.1)
    setFont(ctx, numberSize * 0.62, 'sans', 500)
    ctx.fillStyle = ink.muted
    ctx.textAlign = 'right'
    ctx.fillText(pair.secondary, box.x + box.w - pad, box.y + box.h - pad * 1.15)
    ctx.textAlign = 'left'
  }
  if (!scenario.met && year > ensemble.assumptions.endYear - 1.2 && snap.displacement < 0.98) {
    setFont(ctx, Math.max(10, box.w * 0.045), 'sans', 700)
    ctx.fillStyle = ink.coral
    ctx.textAlign = 'right'
    ctx.textBaseline = 'top'
    ctx.fillText('SHORT', box.x + box.w - pad, box.y + pad)
    ctx.textAlign = 'left'
  }
}

function drawMetric(
  ctx: CanvasRenderingContext2D,
  box: Box,
  scenario: ScenarioResult,
  ensemble: Ensemble,
  reveal: number,
  metric: MetricId,
  maxCost: number,
): void {
  if (metric === 'energy') drawSeries(ctx, box, scenario, ensemble.maxGenTwh, reveal, genAt, false)
  else if (metric === 'capacity') drawSeries(ctx, box, scenario, ensemble.maxGw, reveal, capsAt, true)
  else if (metric === 'cost') drawValueLine(ctx, box, scenario, reveal, maxCost, (snap) => snap.systemUsdPerMwh, ink.amber)
  else if (metric === 'emissions') drawValueLine(ctx, box, scenario, reveal, ensemble.maxAnnualGt, (snap) => snap.emissionsGt, ink.coral)
  else if (metric === 'bills') drawValueLine(ctx, box, scenario, reveal, billScale(ensemble), (snap) => snap.energyBurden, ink.amber)
  else if (metric === 'warming') {
    const scale = Math.max(2, maxOver(ensemble, (snap) => Math.max(snap.warmingC, snap.frozenWarmingC)))
    drawValueLine(ctx, box, scenario, reveal, scale, (snap) => snap.warmingC, ink.coral)
    drawValueLine(ctx, box, scenario, reveal, scale, (snap) => snap.frozenWarmingC, ink.muted, false)
  } else drawValueLine(ctx, box, scenario, reveal, 1, (snap) => snap.displacement, ink.teal)
}

function paintChartEdge(ctx: CanvasRenderingContext2D, band: Box, value: string): void {
  const size = Math.max(11, Math.min(22, band.h * 0.22))
  setFont(ctx, size, 'sans', 650)
  const padX = size * 0.45
  const valueW = ctx.measureText(value).width
  const tagH = size * 1.5
  const tagW = valueW + padX * 2
  const x = band.x + band.w - tagW - 6
  const y = band.h < 72 ? band.y + 4 : band.y + (band.h - tagH) / 2
  ctx.fillStyle = 'rgba(244, 240, 230, 0.92)'
  roundRect(ctx, x, y, tagW, tagH, 6)
  ctx.fill()
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, x + tagW - padX, y + tagH / 2)
  ctx.textAlign = 'left'
}

function paintBandTag(ctx: CanvasRenderingContext2D, band: Box, title: string, value: string, reserveRight = false): void {
  const size = Math.max(9, Math.min(16, band.h * 0.28))
  setFont(ctx, size, 'sans', 650)
  const titleW = ctx.measureText(title).width
  setFont(ctx, size, 'sans', 560)
  const valueW = value ? ctx.measureText(value).width : 0
  const gap = value ? size * 0.7 : 0
  const maxW = reserveRight ? band.w * 0.46 : band.w - 8
  const tagW = Math.min(maxW, titleW + valueW + gap + size)
  const tagH = size * 1.45
  ctx.fillStyle = 'rgba(244, 240, 230, 0.9)'
  roundRect(ctx, band.x + 4, band.y + 4, tagW, tagH, 5)
  ctx.fill()
  setFont(ctx, size, 'sans', 650)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, band.x + 4 + size * 0.4, band.y + 4 + tagH / 2)
  if (value && titleW + valueW + gap + size <= maxW) {
    setFont(ctx, size, 'sans', 560)
    ctx.textAlign = 'right'
    ctx.fillText(value, band.x + 4 + tagW - size * 0.35, band.y + 4 + tagH / 2)
  }
  ctx.textAlign = 'left'
}

function maxOver(ensemble: Ensemble, read: (snap: YearSnapshot) => number): number {
  let max = 0
  for (const scenario of ensemble.scenarios) {
    for (const snap of scenario.years) max = Math.max(max, read(snap))
  }
  return Math.max(max, 1) * 1.08
}

/** Share-of-income scale. A few percent of income must not be drawn on a 0–100% axis. */
function billScale(ensemble: Ensemble): number {
  let peak = 0
  for (const scenario of ensemble.scenarios) {
    for (const snap of scenario.years) peak = Math.max(peak, snap.energyBurden)
  }
  return Math.max(0.08, peak * 1.15)
}

function drawValueLine(
  ctx: CanvasRenderingContext2D,
  box: Box,
  scenario: ScenarioResult,
  reveal: number,
  maxValue: number,
  read: (snap: YearSnapshot) => number,
  color: string,
  fill = true,
): void {
  const n = scenario.years.length
  const scale = Math.max(maxValue, 1e-6)
  const indexFloat = clamp(reveal, 0, 1) * (n - 1)
  const last = Math.floor(indexFloat)
  const frac = indexFloat - last
  const points: { index: number; value: number }[] = []
  for (let i = 0; i <= last; i += 1) points.push({ index: i, value: read(scenario.years[i]) })
  if (frac > 0.001 && last < n - 1) {
    const a = read(scenario.years[last])
    const b = read(scenario.years[last + 1])
    points.push({ index: indexFloat, value: a + (b - a) * frac })
  }
  if (points.length === 1) points.push({ index: 0.45, value: points[0].value })
  const xy = points.map((point) => ({
    x: box.x + (point.index / (n - 1)) * box.w,
    y: box.y + box.h - (Math.max(0, point.value) / scale) * box.h,
  }))

  ctx.save()
  roundRect(ctx, box.x, box.y, box.w, box.h, 8)
  ctx.clip()
  if (fill) {
    ctx.fillStyle = 'rgba(28, 27, 23, 0.03)'
    ctx.fillRect(box.x, box.y, box.w, box.h)
  }
  ctx.beginPath()
  xy.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y)
    else ctx.lineTo(point.x, point.y)
  })
  ctx.lineTo(xy[xy.length - 1].x, box.y + box.h)
  ctx.lineTo(xy[0].x, box.y + box.h)
  ctx.closePath()
  if (fill) {
    ctx.save()
    ctx.globalAlpha *= 0.22
    ctx.fillStyle = color
    ctx.fill()
    ctx.restore()
  }
  ctx.beginPath()
  xy.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y)
    else ctx.lineTo(point.x, point.y)
  })
  ctx.lineWidth = Math.max(1.75, box.h * 0.045)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = color
  ctx.stroke()
  ctx.restore()
}

function drawSeries(
  ctx: CanvasRenderingContext2D,
  box: Box,
  scenario: ScenarioResult,
  maxValue: number,
  reveal: number,
  valuesAt: (scenario: ScenarioResult, index: number) => number[],
  showBuilding: boolean,
): void {
  const n = scenario.years.length
  const scale = Math.max(maxValue, 1)
  const indexFloat = clamp(reveal, 0, 1) * (n - 1)
  const last = Math.floor(indexFloat)
  const frac = indexFloat - last
  const samples: { index: number; caps: number[]; building: number[] }[] = []
  for (let i = 0; i <= last; i += 1) {
    samples.push({ index: i, caps: valuesAt(scenario, i), building: showBuilding ? buildingAt(scenario, i) : [] })
  }
  if (frac > 0.001 && last < n - 1) {
    const a = valuesAt(scenario, last)
    const b = valuesAt(scenario, last + 1)
    const buildA = showBuilding ? buildingAt(scenario, last) : []
    const buildB = showBuilding ? buildingAt(scenario, last + 1) : []
    samples.push({
      index: indexFloat,
      caps: a.map((value, layer) => value + (b[layer] - value) * frac),
      building: buildA.map((value, layer) => value + (buildB[layer] - value) * frac),
    })
  }
  if (samples.length === 1) {
    samples.push({ index: 0.45, caps: samples[0].caps, building: samples[0].building })
  }

  ctx.save()
  roundRect(ctx, box.x, box.y, box.w, box.h, 8)
  ctx.clip()
  ctx.fillStyle = 'rgba(28, 27, 23, 0.03)'
  ctx.fillRect(box.x, box.y, box.w, box.h)

  for (let layer = 0; layer < TECH_DRAW.length; layer += 1) {
    ctx.beginPath()
    samples.forEach((sample, point) => {
      const x = box.x + (sample.index / (n - 1)) * box.w
      const below = sample.caps.slice(0, layer).reduce((sum, value) => sum + value, 0)
      const y = box.y + box.h - ((below + sample.caps[layer]) / scale) * box.h
      if (point === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    for (let point = samples.length - 1; point >= 0; point -= 1) {
      const sample = samples[point]
      const x = box.x + (sample.index / (n - 1)) * box.w
      const below = sample.caps.slice(0, layer).reduce((sum, value) => sum + value, 0)
      const y = box.y + box.h - (below / scale) * box.h
      ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fillStyle = TECH_DRAW[layer].color
    ctx.fill()
  }
  if (showBuilding) {
    ctx.globalAlpha *= 0.38
    for (let layer = 0; layer < TECH_DRAW.length; layer += 1) {
      if (samples.every((sample) => (sample.building[layer] ?? 0) <= 0)) continue
      ctx.beginPath()
      samples.forEach((sample, point) => {
        const x = box.x + (sample.index / (n - 1)) * box.w
        const below = sumThrough(sample.caps, TECH_DRAW.length) + sumThrough(sample.building, layer)
        const y = box.y + box.h - ((below + sample.building[layer]) / scale) * box.h
        if (point === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      for (let point = samples.length - 1; point >= 0; point -= 1) {
        const sample = samples[point]
        const x = box.x + (sample.index / (n - 1)) * box.w
        const below = sumThrough(sample.caps, TECH_DRAW.length) + sumThrough(sample.building, layer)
        const y = box.y + box.h - (below / scale) * box.h
        ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fillStyle = TECH_DRAW[layer].color
      ctx.fill()
    }
  }
  ctx.restore()
}

function sumThrough(values: number[], count: number): number {
  let total = 0
  for (let index = 0; index < count; index += 1) total += values[index]
  return total
}

function capsAt(scenario: ScenarioResult, index: number): number[] {
  const snap = scenario.years[index]
  return TECH_DRAW.map((tech) => snap.capGw[tech.key])
}

function genAt(scenario: ScenarioResult, index: number): number[] {
  const snap = scenario.years[index]
  return TECH_DRAW.map((tech) => snap.genTwh[tech.key])
}

function buildingAt(scenario: ScenarioResult, index: number): number[] {
  const snap = scenario.years[index]
  return TECH_DRAW.map((tech) => snap.buildingGw[tech.key])
}

function drawMixBar(ctx: CanvasRenderingContext2D, box: Box, snap: YearSnapshot, reveal: number): void {
  const total = TECH_DRAW.reduce((sum, tech) => sum + snap.genTwh[tech.key], 0) || 1
  let x = box.x
  const width = box.w * clamp(reveal, 0, 1)
  roundRect(ctx, box.x, box.y, box.w, box.h, box.h / 2)
  ctx.fillStyle = 'rgba(28,27,23,0.06)'
  ctx.fill()
  ctx.save()
  roundRect(ctx, box.x, box.y, box.w, box.h, box.h / 2)
  ctx.clip()
  for (const tech of TECH_DRAW) {
    const slice = (snap.genTwh[tech.key] / total) * width
    ctx.fillStyle = tech.color
    ctx.fillRect(x, box.y, slice + 0.5, box.h)
    x += slice
  }
  ctx.restore()
}

function drawMoneyRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scenario: ScenarioResult,
  maxCapex: number,
  reveal: number,
): void {
  setFont(ctx, Math.max(14, w * 0.028), 'sans', 650)
  ctx.fillStyle = ink.teal
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(scenario.meta.id, x, y)
  setFont(ctx, Math.max(13, w * 0.024), 'sans', 500)
  ctx.fillStyle = ink.ink
  ctx.fillText(scenario.meta.film, x + w * 0.06, y)
  const barY = y + h * 0.48
  roundRect(ctx, x, barY, w * 0.62, Math.max(12, h * 0.28), 7)
  ctx.fillStyle = 'rgba(28,27,23,0.06)'
  ctx.fill()
  const filled = w * 0.62 * (scenario.final.cumulativeCapexT / maxCapex) * reveal
  roundRect(ctx, x, barY, Math.max(2, filled), Math.max(12, h * 0.28), 7)
  ctx.fillStyle = scenario.met ? ink.teal : ink.amber
  ctx.fill()
  setFont(ctx, Math.max(14, w * 0.028), 'sans', 620)
  ctx.fillStyle = ink.ink
  ctx.textAlign = 'right'
  ctx.fillText(formatTrillion(scenario.final.cumulativeCapexT), x + w * 0.78, y)
  setFont(ctx, Math.max(13, w * 0.024), 'sans', 500)
  ctx.fillStyle = ink.muted
  ctx.fillText(formatDollarsPerMwh(scenario.final.systemUsdPerMwh), x + w, y)
  if (!scenario.met) {
    ctx.fillStyle = ink.coral
    ctx.textAlign = 'right'
    ctx.fillText('short', x + w, barY + h * 0.22)
  }
  ctx.textAlign = 'left'
}

function drawYearTicks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  year: number,
  ensemble: Ensemble,
): void {
  const start = ensemble.assumptions.startYear
  const end = ensemble.assumptions.endYear
  ctx.fillStyle = 'rgba(28,27,23,0.12)'
  ctx.fillRect(x, y, w, 2)
  const progress = clamp((year - start) / (end - start), 0, 1)
  ctx.fillStyle = ink.teal
  ctx.fillRect(x, y, w * progress, 2)
  for (const mark of [2036, 2046, 2056, 2066, 2076]) {
    if (mark < start || mark > end) continue
    const px = x + ((mark - start) / (end - start)) * w
    ctx.fillStyle = ink.ink
    ctx.fillRect(px, y - 3, 1.5, 8)
  }
}

function drawLegend(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, size: number): void {
  setFont(ctx, size, 'sans', 500)
  let cursor = x
  const rowH = size * 1.8
  let row = 0
  for (const tech of TECH_DRAW) {
    const labelW = size * 1.4 + ctx.measureText(tech.label).width + size
    if (cursor + labelW > x + w && cursor > x) {
      row += 1
      cursor = x
    }
    const yy = y + row * rowH
    ctx.fillStyle = tech.color
    roundRect(ctx, cursor, yy, size * 0.85, size * 0.85, 2)
    ctx.fill()
    ctx.fillStyle = ink.muted
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(tech.label, cursor + size * 1.15, yy)
    cursor += labelW
  }
}

function eyebrow(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number): void {
  setFont(ctx, Math.max(11, w * 0.02), 'sans', 620)
  ctx.fillStyle = ink.teal
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.letterSpacing = `${Math.max(1.2, w * 0.0022)}px`
  ctx.fillText(text, x, y)
  ctx.letterSpacing = '0px'
}

function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  family: 'display' | 'sans',
  weight: number,
  italic = false,
): void {
  const name = family === 'display' ? 'Fraunces, Georgia, serif' : 'Outfit, sans-serif'
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${Math.round(size)}px ${name}`
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  family: 'display' | 'sans',
  weight: number,
): number {
  let next = size
  setFont(ctx, next, family, weight)
  while (next > 10 && ctx.measureText(text).width > maxWidth) {
    next -= 1
    setFont(ctx, next, family, weight)
  }
  return next
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  lineHeight: number,
  family: 'display' | 'sans' = 'sans',
  weight = 500,
  italic = false,
): number {
  setFont(ctx, size, family, weight, italic)
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else current = trial
  }
  if (current) lines.push(current)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * size * lineHeight))
  return lines.length * size * lineHeight
}

function gridBoxes(area: Box, columns: number, rows: number, gap: number): Box[] {
  const pw = (area.w - gap * (columns - 1)) / columns
  const ph = (area.h - gap * (rows - 1)) / rows
  const boxes: Box[] = []
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      boxes.push({
        x: area.x + column * (pw + gap),
        y: area.y + row * (ph + gap),
        w: pw,
        h: ph,
      })
    }
  }
  return boxes
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function fadeIn(local: number): number {
  return clamp(local / 0.18, 0, 1)
}

function ease(value: number): number {
  const x = clamp(value, 0, 1)
  return 1 - (1 - x) ** 3
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
