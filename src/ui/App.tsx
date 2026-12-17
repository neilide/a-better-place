import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { selectMetrics } from '../film/copy'
import { drawFrame, type FocusId } from '../film/draw'
import { recordFilm } from '../film/encode'
import { defaultAssumptions } from '../model/defaults'
import { simulateAll } from '../model/simulate'
import type { Assumptions, MetricId } from '../model/types'
import { Panel, SHAPES, type ShapeId } from './Panel'
import { Readout } from './Readout'
import { Stage } from './Stage'

const METRICS: { id: MetricId; label: string }[] = [
  { id: 'capacity', label: 'Capacity' },
  { id: 'energy', label: 'TWh' },
  { id: 'cost', label: 'Cost' },
  { id: 'emissions', label: 'Carbon' },
  { id: 'fuel', label: 'Fuel' },
  { id: 'bills', label: 'Bills' },
  { id: 'warming', label: 'Warming' },
]

export function App() {
  const [assumptions, setAssumptions] = useState<Assumptions>(defaultAssumptions)
  const [year, setYear] = useState(defaultAssumptions.startYear)
  const [playing, setPlaying] = useState(false)
  const [watchSeconds, setWatchSeconds] = useState(40)
  const [focus, setFocus] = useState<FocusId>('all')
  const [metric, setMetric] = useState<MetricId[]>(['capacity'])
  const [panelOpen, setPanelOpen] = useState(false)
  const [shape, setShape] = useState<ShapeId>('portrait')
  const [duration, setDuration] = useState(30)
  const [rendering, setRendering] = useState(false)
  const [progress, setProgress] = useState(0)
  const [exportNote, setExportNote] = useState<string | null>(null)
  const [download, setDownload] = useState<{ url: string; name: string; note: string } | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const yearRef = useRef(year)
  const abortRef = useRef<AbortController | null>(null)
  yearRef.current = year

  const ensemble = useMemo(() => simulateAll(assumptions), [assumptions])
  const selectedShape = SHAPES.find((item) => item.id === shape) ?? SHAPES[0]

  useEffect(() => {
    if (!playing || rendering) return
    let frame = 0
    let start: number | null = null
    const origin = yearRef.current >= assumptions.endYear - 0.05 ? assumptions.startYear : yearRef.current
    if (origin !== yearRef.current) setYear(origin)
    const span = assumptions.endYear - origin
    const ms = watchSeconds * 1000 * (span / (assumptions.endYear - assumptions.startYear))
    const tick = (now: number) => {
      if (start == null) start = now
      const fraction = Math.min(1, (now - start) / ms)
      setYear(origin + fraction * span)
      if (fraction < 1) frame = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [assumptions.endYear, assumptions.startYear, playing, rendering, watchSeconds])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== ' ' || event.repeat) return
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return
      event.preventDefault()
      if (!rendering) setPlaying((value) => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [rendering])

  function togglePlay() {
    if (rendering) return
    setExportNote(null)
    setPlaying((value) => !value)
  }

  function scrub(next: number) {
    setPlaying(false)
    setYear(Math.min(assumptions.endYear, Math.max(assumptions.startYear, next)))
  }

  async function renderVideo() {
    const canvas = canvasRef.current
    if (!canvas || rendering) return
    setPlaying(false)
    setPanelOpen(false)
    setExportNote(null)
    setDownload((current) => {
      if (current) URL.revokeObjectURL(current.url)
      return null
    })
    const frozen = ensemble
    const controller = new AbortController()
    abortRef.current = controller
    setRendering(true)
    setProgress(0)
    await nextPaint()
    canvas.width = selectedShape.width
    canvas.height = selectedShape.height
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) {
      setRendering(false)
      setExportNote('This browser could not open a drawing surface.')
      return
    }
    try {
      const recorded = await recordFilm({
        canvas,
        fps: 30,
        duration,
        signal: controller.signal,
        onProgress: setProgress,
        draw: (time) => {
          drawFrame(context, {
            ensemble: frozen,
            year: frozen.assumptions.startYear,
            mode: 'film',
            filmProgress: duration === 0 ? 0 : time / duration,
            filmDuration: duration,
            focus,
            metric,
          })
        },
      })
      const url = URL.createObjectURL(recorded.blob)
      const name = `a-better-place-${frozen.runCode}.${recorded.extension}`
      setDownload({
        url,
        name,
        note: recorded.extension === 'mp4'
          ? `${(recorded.blob.size / 1_000_000).toFixed(1)} MB MP4`
          : `${(recorded.blob.size / 1_000_000).toFixed(1)} MB WebM. LinkedIn prefers MP4 — render this cut in desktop Chrome or Edge if the upload is refused.`,
      })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setExportNote(error instanceof Error ? error.message : 'The video could not be recorded.')
      }
    } finally {
      setRendering(false)
      abortRef.current = null
    }
  }

  function cancelRender() {
    abortRef.current?.abort()
  }

  const span = assumptions.endYear - assumptions.startYear
  const fill = ((year - assumptions.startYear) / span) * 100

  return (
    <div className="shell">
      <header className="top">
        <div>
          <div className="mark">A Better Place</div>
          <div className="kicker">Global Energy Futures</div>
        </div>
        <div className="top-actions">
          <span className="pill">Illustrative</span>
          <button type="button" className="ghost only-mobile" onClick={() => setPanelOpen(true)}>Assumptions</button>
        </div>
      </header>

      <div className="chips" role="toolbar" aria-label="View">
        <button type="button" className={focus === 'all' ? 'chip on' : 'chip'} onClick={() => setFocus('all')}>All four</button>
        {ensemble.scenarios.map((scenario) => (
          <button key={scenario.meta.id} type="button" className={focus === scenario.meta.id ? 'chip on' : 'chip'} onClick={() => setFocus(scenario.meta.id)}>
            {scenario.meta.id}
          </button>
        ))}
        {METRICS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={metric.includes(item.id) ? 'chip on' : 'chip'}
            aria-pressed={metric.includes(item.id)}
            title="Hold Ctrl and click to add this to the graph"
            onClick={(event) => {
              const additive = event.ctrlKey || event.metaKey || event.shiftKey
              setMetric((current) => selectMetrics(current, item.id, additive))
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Stage
        ensemble={ensemble}
        year={year}
        focus={focus}
        metric={metric}
        recording={rendering}
        aspect={rendering ? `${selectedShape.width} / ${selectedShape.height}` : '4 / 5'}
        canvasRef={canvasRef}
      />

      <div className="transport">
        <button type="button" className="play" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} disabled={rendering}>
          {playing ? <span className="pause-icon" /> : <span className="play-icon" />}
        </button>
        <div
          className="scrub"
          role="slider"
          tabIndex={0}
          aria-valuemin={assumptions.startYear}
          aria-valuemax={assumptions.endYear}
          aria-valuenow={Math.round(year)}
          aria-label="Year"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            seek(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(event)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') scrub(year + 1)
            if (event.key === 'ArrowLeft') scrub(year - 1)
          }}
        >
          <div className="scrub-track" />
          <div className="scrub-fill" style={{ width: `${fill}%` }} />
          <div className="scrub-thumb" style={{ left: `${fill}%` }} />
        </div>
        <button type="button" className="record" onClick={rendering ? cancelRender : openRecord}>
          <span className="rec-dot" />
          {rendering ? `${Math.round(progress * 100)}%` : 'Record'}
        </button>
        {download ? <a className="download" href={download.url} download={download.name}>Download</a> : null}
        {download || exportNote ? <p className="transport-note only-mobile">{exportNote ?? download?.note}</p> : null}
      </div>

      <div className="only-mobile">
        <Readout ensemble={ensemble} year={year} />
      </div>

      <aside className={panelOpen ? 'side open' : 'side'}>
        <div className="only-desktop">
          <Readout ensemble={ensemble} year={year} />
        </div>
        <Panel
          assumptions={assumptions}
          ensemble={ensemble}
          watchSeconds={watchSeconds}
          duration={duration}
          shape={shape}
          rendering={rendering}
          progress={progress}
          onAssumptions={(next) => {
            setAssumptions(next)
            setYear((current) => Math.min(next.endYear, Math.max(next.startYear, current)))
          }}
          onWatchSeconds={setWatchSeconds}
          onDuration={setDuration}
          onShape={setShape}
          onRender={() => void renderVideo()}
          onClose={() => setPanelOpen(false)}
        />
        {download ? <p className="export-note">{download.note}</p> : null}
      </aside>
    </div>
  )

  function openRecord() {
    setPanelOpen(true)
    requestAnimationFrame(() => {
      document.getElementById('record-block')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function seek(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    scrub(assumptions.startYear + fraction * span)
  }
}

function nextPaint(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
}
