import { useRef, useEffect, useCallback, useState } from 'react'
import { useSession } from '../context/SessionContext'

export function useWebcam() {
  const { state, dispatch } = useSession()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([])

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  const enumerateDevices = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      setAvailableDevices(devices.filter(d => d.kind === 'videoinput'))
    } catch {
      // ignore enumeration errors
    }
  }, [])

  const startStream = useCallback(async () => {
    try {
      const constraints: MediaStreamConstraints = {
        video: state.webcam.deviceId
          ? { deviceId: { exact: state.webcam.deviceId } }
          : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }

      dispatch({ type: 'SET_WEBCAM_PERMISSION', permission: 'granted' })
      await enumerateDevices()

      // Listen for track ended (user revokes permission mid-stream)
      stream.getVideoTracks().forEach(track => {
        track.addEventListener('ended', () => {
          stopStream()
          dispatch({ type: 'SET_WEBCAM_PERMISSION', permission: 'prompt' })
          dispatch({ type: 'TOGGLE_WEBCAM' }) // disable webcam
        })
      })
    } catch (err: unknown) {
      const error = err as DOMException
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        dispatch({ type: 'SET_WEBCAM_PERMISSION', permission: 'denied' })
      } else {
        dispatch({
          type: 'SET_WEBCAM_PERMISSION',
          permission: 'error',
          errorMessage: error.message || 'Failed to access camera',
        })
      }
    }
  }, [state.webcam.deviceId, dispatch, enumerateDevices, stopStream])

  // Start/stop stream when webcam is toggled
  useEffect(() => {
    if (state.webcam.isEnabled) {
      startStream()
    } else {
      stopStream()
    }

    return () => {
      stopStream()
    }
  }, [state.webcam.isEnabled]) // eslint-disable-line react-hooks/exhaustive-deps

  // Restart stream when device changes
  useEffect(() => {
    if (state.webcam.isEnabled && state.webcam.permission === 'granted' && state.webcam.deviceId) {
      stopStream()
      startStream()
    }
  }, [state.webcam.deviceId]) // eslint-disable-line react-hooks/exhaustive-deps

  const retryPermission = useCallback(() => {
    dispatch({ type: 'SET_WEBCAM_PERMISSION', permission: 'prompt' })
    startStream()
  }, [dispatch, startStream])

  return {
    videoRef,
    stream: streamRef.current,
    streamRef,
    availableDevices,
    retryPermission,
  }
}
