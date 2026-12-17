import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { drawFrame, type FocusId } from '../film/draw'
import type { Ensemble, MetricId } from '../model/types'

interface StageProps {
  ensemble: Ensemble
  year: number
  focus: FocusId
  metric: MetricId[]
  recording: boolean
  aspect: string
  canvasRef: RefObject<HTMLCanvasElement | null>
}

export function Stage({ ensemble, year, focus, metric, recording, aspect, canvasRef }: StageProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    let cancel = false
    document.fonts.ready.then(() => {
      if (!cancel) setFontsReady(true)
    })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    const observer = new ResizeObserver(() => {
      const rect = node.getBoundingClientRect()
      setBox({ width: rect.width, height: rect.height })
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || recording || !fontsReady || box.width < 2) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const width = Math.max(2, Math.round(box.width * dpr))
    const height = Math.max(2, Math.round(box.height * dpr))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return
    drawFrame(ctx, {
      ensemble,
      year,
      mode: 'stage',
      filmProgress: 0,
      filmDuration: 1,
      focus,
      metric,
    })
  }, [box.height, box.width, canvasRef, ensemble, focus, fontsReady, metric, recording, year])

  return (
    <div className="stage-wrap">
      <div className="stage-frame" ref={wrapRef} style={{ aspectRatio: aspect }}>
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
    </div>
  )
}
