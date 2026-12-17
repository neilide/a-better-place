import { ArrayBufferTarget, Muxer } from 'mp4-muxer'

export interface RecordOptions {
  canvas: HTMLCanvasElement
  fps: number
  duration: number
  draw: (timeSeconds: number) => void
  onProgress: (fraction: number) => void
  signal: AbortSignal
}

export interface RecordedVideo {
  blob: Blob
  extension: 'mp4' | 'webm'
  mime: string
}

const H264_CANDIDATES = ['avc1.640033', 'avc1.640028', 'avc1.4d0033', 'avc1.4d0028', 'avc1.420033', 'avc1.42E01E']

export async function recordFilm(options: RecordOptions): Promise<RecordedVideo> {
  if (typeof VideoEncoder !== 'undefined') {
    try {
      return await recordMp4(options)
    } catch (error) {
      if (options.signal.aborted) throw error
    }
  }
  return recordWebm(options)
}

async function recordMp4(options: RecordOptions): Promise<RecordedVideo> {
  const { canvas, fps, duration, draw, onProgress, signal } = options
  const width = canvas.width
  const height = canvas.height
  if (width % 2 !== 0 || height % 2 !== 0) throw new Error('Video dimensions must be even.')
  const bitrate = Math.round(Math.min(12_000_000, Math.max(4_500_000, width * height * fps * 0.1)))
  const codec = await firstSupportedCodec(width, height, bitrate, fps)
  if (!codec) throw new Error('No H.264 encoder')

  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width, height, frameRate: fps },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  })

  let encoderError: Error | null = null
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (error) => {
      encoderError = error instanceof Error ? error : new Error(String(error))
    },
  })
  encoder.configure({
    codec,
    width,
    height,
    bitrate,
    framerate: fps,
    avc: { format: 'avc' },
    latencyMode: 'quality',
    hardwareAcceleration: 'prefer-hardware',
  })

  const frames = Math.max(1, Math.round(duration * fps))
  const frameDuration = Math.round(1_000_000 / fps)
  try {
    for (let index = 0; index < frames; index += 1) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError')
      if (encoderError) throw encoderError
      draw(index / fps)
      const frame = new VideoFrame(canvas, { timestamp: index * frameDuration, duration: frameDuration })
      encoder.encode(frame, { keyFrame: index % (fps * 2) === 0 })
      frame.close()
      if (encoder.encodeQueueSize > 6) await waitForDequeue(encoder)
      if (index % 2 === 0) {
        onProgress((index + 1) / frames)
        await nextFrame()
      }
    }
    await encoder.flush()
    if (encoderError) throw encoderError
  } finally {
    if (encoder.state !== 'closed') encoder.close()
  }

  muxer.finalize()
  onProgress(1)
  return {
    blob: new Blob([target.buffer], { type: 'video/mp4' }),
    extension: 'mp4',
    mime: 'video/mp4',
  }
}

async function firstSupportedCodec(width: number, height: number, bitrate: number, fps: number): Promise<string | null> {
  for (const codec of H264_CANDIDATES) {
    try {
      const support = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        avc: { format: 'avc' },
        hardwareAcceleration: 'prefer-hardware',
      })
      if (support.supported) return codec
    } catch {
      // Try the next profile.
    }
  }
  return null
}

function waitForDequeue(encoder: VideoEncoder): Promise<void> {
  return new Promise((resolve) => {
    encoder.addEventListener('dequeue', () => resolve(), { once: true })
  })
}

async function recordWebm(options: RecordOptions): Promise<RecordedVideo> {
  const { canvas, fps, duration, draw, onProgress, signal } = options
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type))
  if (!mime) throw new Error('This browser cannot record video.')
  const stream = canvas.captureStream(0)
  const track = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  const stopped = new Promise<void>((resolve) => {
    recorder.addEventListener('stop', () => resolve(), { once: true })
  })
  recorder.start()
  const frames = Math.max(1, Math.round(duration * fps))
  try {
    for (let index = 0; index < frames; index += 1) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError')
      draw(index / fps)
      track.requestFrame()
      onProgress((index + 1) / frames)
      await delay(1000 / fps)
    }
  } finally {
    if (recorder.state !== 'inactive') recorder.stop()
  }
  await stopped
  stream.getTracks().forEach((item) => item.stop())
  return {
    blob: new Blob(chunks, { type: mime }),
    extension: 'webm',
    mime,
  }
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
