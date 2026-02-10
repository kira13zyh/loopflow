export function getSupportedMimeType(): string | null {
  const types = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ]
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) return type
  }
  return null
}

export function drawWatermark(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const fontSize = Math.max(14, Math.floor(height / 30))
  ctx.save()
  ctx.font = `bold ${fontSize}px sans-serif`
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText('LoopFlow', width - 12, height - 10)
  ctx.restore()
}

export function computeCanvasDimensions(
  videoEl: HTMLVideoElement | null,
  webcamStream: MediaStream | null,
  mode: 'composite' | 'webcam-only'
): { width: number; height: number; videoWidth: number; videoHeight: number; webcamWidth: number; webcamHeight: number } {
  const MAX_HEIGHT = 720

  if (mode === 'webcam-only') {
    const track = webcamStream?.getVideoTracks()[0]
    const settings = track?.getSettings()
    let h = settings?.height || 720
    let w = settings?.width || 1280
    if (h > MAX_HEIGHT) {
      const ratio = MAX_HEIGHT / h
      h = MAX_HEIGHT
      w = Math.round(w * ratio)
    }
    return { width: w, height: h, videoWidth: 0, videoHeight: 0, webcamWidth: w, webcamHeight: h }
  }

  // Composite mode
  const vw = videoEl?.videoWidth || 1280
  const vh = videoEl?.videoHeight || 720

  const track = webcamStream?.getVideoTracks()[0]
  const settings = track?.getSettings()
  const cw = settings?.width || 1280
  const ch = settings?.height || 720

  // Normalize both to same height, then cap at MAX_HEIGHT
  const targetHeight = Math.min(vh, ch, MAX_HEIGHT)
  const videoScale = targetHeight / vh
  const webcamScale = targetHeight / ch

  const scaledVideoWidth = Math.round(vw * videoScale)
  const scaledWebcamWidth = Math.round(cw * webcamScale)

  return {
    width: scaledVideoWidth + scaledWebcamWidth,
    height: targetHeight,
    videoWidth: scaledVideoWidth,
    videoHeight: targetHeight,
    webcamWidth: scaledWebcamWidth,
    webcamHeight: targetHeight,
  }
}

export function generateFilename(): string {
  const now = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  const ext = getSupportedMimeType()?.includes('mp4') ? 'mp4' : 'webm'
  return `loopflow-recording-${date}-${time}.${ext}`
}

export function supportsRecording(): boolean {
  return (
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function' &&
    getSupportedMimeType() !== null
  )
}
