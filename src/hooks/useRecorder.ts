import { useRef, useCallback, useEffect } from 'react'
import { useSession } from '../context/SessionContext'
import {
  getSupportedMimeType,
  drawWatermark,
  computeCanvasDimensions,
  generateFilename,
  supportsRecording,
} from '../utils/recording'
import type { RefObject } from 'react'

interface UseRecorderOptions {
  videoElementRef: RefObject<HTMLVideoElement | null>
  webcamStreamRef: RefObject<MediaStream | null>
  webcamVideoRef: RefObject<HTMLVideoElement | null>
  videoAreaRef: RefObject<HTMLDivElement | null>
  isYouTube: boolean
}

export function useRecorder({
  videoElementRef,
  webcamStreamRef,
  webcamVideoRef,
  videoAreaRef,
  isYouTube,
}: UseRecorderOptions) {
  const { state, dispatch } = useSession()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const rafRef = useRef<number>(0)
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isRecordingRef = useRef(false)

  // Screen capture state (for YouTube screen-composite)
  const displayStreamRef = useRef<MediaStream | null>(null)
  const displayVideoRef = useRef<HTMLVideoElement | null>(null)

  const webcamEnabled = state.webcam.isEnabled && state.webcam.permission === 'granted'
  const hasDisplayMedia = typeof navigator.mediaDevices?.getDisplayMedia === 'function'

  const recordingMode: 'composite' | 'screen-composite' | 'webcam-only' | null = !webcamEnabled
    ? null
    : isYouTube
      ? (hasDisplayMedia ? 'screen-composite' : 'webcam-only')
      : 'composite'

  const canRecord = webcamEnabled && supportsRecording()

  // Store latest values in refs so the RAF loop always reads current state
  const recordingModeRef = useRef(recordingMode)
  recordingModeRef.current = recordingMode
  const isMirroredRef = useRef(state.webcam.isMirrored)
  isMirroredRef.current = state.webcam.isMirrored

  const stopDisplayCapture = useCallback(() => {
    if (displayStreamRef.current) {
      displayStreamRef.current.getTracks().forEach(t => t.stop())
      displayStreamRef.current = null
    }
    if (displayVideoRef.current) {
      displayVideoRef.current.pause()
      displayVideoRef.current.srcObject = null
      displayVideoRef.current = null
    }
  }, [])

  // Stable draw function — reads from refs, never breaks the loop
  const drawFrame = useCallback(() => {
    if (!isRecordingRef.current) return

    const canvas = canvasRef.current
    if (!canvas) {
      rafRef.current = requestAnimationFrame(drawFrame)
      return
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      rafRef.current = requestAnimationFrame(drawFrame)
      return
    }

    const mode = recordingModeRef.current
    const isMirrored = isMirroredRef.current

    if (mode === 'composite') {
      const videoEl = videoElementRef.current
      const webcamEl = webcamVideoRef.current

      if (videoEl && webcamEl && videoEl.videoWidth > 0) {
        const dims = computeCanvasDimensions(videoEl, webcamStreamRef.current, 'composite')
        if (dims.width > 0 && dims.height > 0) {
          if (canvas.width !== dims.width || canvas.height !== dims.height) {
            canvas.width = dims.width
            canvas.height = dims.height
          }
          ctx.drawImage(videoEl, 0, 0, dims.videoWidth, dims.videoHeight)
          if (isMirrored) {
            ctx.save()
            ctx.translate(dims.videoWidth + dims.webcamWidth, 0)
            ctx.scale(-1, 1)
            ctx.drawImage(webcamEl, 0, 0, dims.webcamWidth, dims.webcamHeight)
            ctx.restore()
          } else {
            ctx.drawImage(webcamEl, dims.videoWidth, 0, dims.webcamWidth, dims.webcamHeight)
          }
          drawWatermark(ctx, dims.width, dims.height)
        }
      }
    } else if (mode === 'screen-composite') {
      const displayVideo = displayVideoRef.current
      const videoAreaEl = videoAreaRef.current
      const webcamEl = webcamVideoRef.current

      if (displayVideo && videoAreaEl && webcamEl && displayVideo.videoWidth > 0) {
        // Crop screen capture to the video area element bounds
        const rect = videoAreaEl.getBoundingClientRect()
        const scaleX = displayVideo.videoWidth / window.innerWidth
        const scaleY = displayVideo.videoHeight / window.innerHeight

        const sx = rect.left * scaleX
        const sy = rect.top * scaleY
        const sw = rect.width * scaleX
        const sh = rect.height * scaleY

        if (sw > 0 && sh > 0) {
          // Compute output dimensions: video area (left) + webcam (right), capped at 720p
          const MAX_HEIGHT = 720
          const videoAspect = sw / sh
          let outVideoHeight = Math.min(Math.round(sh / scaleY), MAX_HEIGHT)
          let outVideoWidth = Math.round(outVideoHeight * videoAspect)

          // Webcam dimensions scaled to same height
          const track = webcamStreamRef.current?.getVideoTracks()[0]
          const settings = track?.getSettings()
          const camW = settings?.width || 1280
          const camH = settings?.height || 720
          const camScale = outVideoHeight / camH
          let outCamWidth = Math.round(camW * camScale)

          const totalWidth = outVideoWidth + outCamWidth

          if (canvas.width !== totalWidth || canvas.height !== outVideoHeight) {
            canvas.width = totalWidth
            canvas.height = outVideoHeight
          }

          // Draw cropped screen capture (video area) on left
          ctx.drawImage(displayVideo, sx, sy, sw, sh, 0, 0, outVideoWidth, outVideoHeight)

          // Draw webcam on right
          if (isMirrored) {
            ctx.save()
            ctx.translate(outVideoWidth + outCamWidth, 0)
            ctx.scale(-1, 1)
            ctx.drawImage(webcamEl, 0, 0, outCamWidth, outVideoHeight)
            ctx.restore()
          } else {
            ctx.drawImage(webcamEl, outVideoWidth, 0, outCamWidth, outVideoHeight)
          }

          drawWatermark(ctx, totalWidth, outVideoHeight)
        }
      }
    } else if (mode === 'webcam-only') {
      const webcamEl = webcamVideoRef.current
      if (webcamEl) {
        const dims = computeCanvasDimensions(null, webcamStreamRef.current, 'webcam-only')
        if (dims.width > 0 && dims.height > 0) {
          if (canvas.width !== dims.width || canvas.height !== dims.height) {
            canvas.width = dims.width
            canvas.height = dims.height
          }
          if (isMirrored) {
            ctx.save()
            ctx.translate(dims.width, 0)
            ctx.scale(-1, 1)
            ctx.drawImage(webcamEl, 0, 0, dims.width, dims.height)
            ctx.restore()
          } else {
            ctx.drawImage(webcamEl, 0, 0, dims.width, dims.height)
          }
          drawWatermark(ctx, dims.width, dims.height)
        }
      }
    }

    // Always schedule next frame
    rafRef.current = requestAnimationFrame(drawFrame)
  }, [videoElementRef, webcamVideoRef, webcamStreamRef, videoAreaRef])

  const stopRecording = useCallback(() => {
    isRecordingRef.current = false
    dispatch({ type: 'SET_RECORDING_STATUS', status: 'stopping' })

    cancelAnimationFrame(rafRef.current)
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current)
      durationIntervalRef.current = null
    }

    const recorder = mediaRecorderRef.current
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    }

    stopDisplayCapture()
  }, [dispatch, stopDisplayCapture])

  const startRecording = useCallback(async () => {
    if (!canRecord || !recordingMode) return

    const mode = recordingMode

    // For screen-composite: acquire display capture first
    if (mode === 'screen-composite') {
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          // Chrome-specific: prefer the current tab
          preferCurrentTab: true,
          selfBrowserSurface: 'include',
        } as DisplayMediaStreamOptions)

        displayStreamRef.current = displayStream

        const displayVideo = document.createElement('video')
        displayVideo.srcObject = displayStream
        displayVideo.muted = true
        displayVideo.playsInline = true
        await displayVideo.play()
        displayVideoRef.current = displayVideo

        // If user stops sharing via browser UI, stop recording
        displayStream.getVideoTracks()[0].addEventListener('ended', () => {
          if (isRecordingRef.current) stopRecording()
        })
      } catch {
        // User denied or getDisplayMedia failed — don't start recording
        return
      }
    }

    // Create canvas if needed
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas')
    }

    chunksRef.current = []

    // Set initial canvas dimensions
    if (mode === 'composite') {
      const videoEl = videoElementRef.current
      const dims = computeCanvasDimensions(videoEl, webcamStreamRef.current, 'composite')
      canvasRef.current.width = Math.max(dims.width, 1)
      canvasRef.current.height = Math.max(dims.height, 1)
    } else {
      // For screen-composite and webcam-only, start with a reasonable default
      canvasRef.current.width = 1280
      canvasRef.current.height = 720
    }

    // Start draw loop
    isRecordingRef.current = true
    rafRef.current = requestAnimationFrame(drawFrame)

    // Capture canvas stream
    const canvasStream = canvasRef.current.captureStream(30)
    const mimeType = getSupportedMimeType()!
    const recorder = new MediaRecorder(canvasStream, { mimeType })
    mediaRecorderRef.current = recorder

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data)
      }
    }

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType })
      const blobUrl = URL.createObjectURL(blob)
      const fileName = generateFilename()
      dispatch({ type: 'SET_RECORDING_BLOB', blobUrl, fileName })
    }

    recorder.start(1000)

    const startedAt = Date.now()
    dispatch({ type: 'SET_RECORDING_STARTED', startedAt, mode })

    durationIntervalRef.current = setInterval(() => {
      dispatch({ type: 'SET_RECORDING_DURATION', duration: Math.floor((Date.now() - startedAt) / 1000) })
    }, 500)
  }, [canRecord, recordingMode, drawFrame, dispatch, videoElementRef, webcamStreamRef, stopRecording])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isRecordingRef.current = false
      cancelAnimationFrame(rafRef.current)
      if (durationIntervalRef.current) clearInterval(durationIntervalRef.current)
      if (mediaRecorderRef.current?.state !== 'inactive') {
        mediaRecorderRef.current?.stop()
      }
      stopDisplayCapture()
    }
  }, [stopDisplayCapture])

  return {
    startRecording,
    stopRecording,
    canRecord,
    recordingMode,
  }
}
