import { useEffect, useRef } from 'react'
import type { PlayerAdapter } from '../types'

interface UseLocalPlayerOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>
  src: string
  onReady: (adapter: PlayerAdapter, duration: number) => void
  onError: (message: string) => void
  onStateChange: (isPlaying: boolean) => void
  onTimeUpdate: (time: number) => void
}

export function useLocalPlayer({
  videoRef,
  src,
  onReady,
  onError,
  onStateChange,
  onTimeUpdate,
}: UseLocalPlayerOptions): void {
  const callbacksRef = useRef({ onReady, onError, onStateChange, onTimeUpdate })
  callbacksRef.current = { onReady, onError, onStateChange, onTimeUpdate }

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    function handleLoadedMetadata() {
      if (!video) return
      const adapter: PlayerAdapter = {
        play: () => { video.play() },
        pause: () => { video.pause() },
        seekTo: (seconds: number) => { video.currentTime = seconds },
        getCurrentTime: () => video.currentTime,
        getDuration: () => video.duration,
        setPlaybackRate: (rate: number) => { video.playbackRate = rate },
        setVolume: (volume: number) => { video.volume = volume / 100 },
        destroy: () => {},
      }
      callbacksRef.current.onReady(adapter, video.duration)
    }

    function handleTimeUpdate() {
      if (!video) return
      callbacksRef.current.onTimeUpdate(video.currentTime)
    }

    function handlePlay() {
      callbacksRef.current.onStateChange(true)
    }

    function handlePause() {
      callbacksRef.current.onStateChange(false)
    }

    function handleError() {
      callbacksRef.current.onError('Cannot play this video file')
    }

    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('play', handlePlay)
    video.addEventListener('pause', handlePause)
    video.addEventListener('error', handleError)

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('pause', handlePause)
      video.removeEventListener('error', handleError)
    }
  }, [src, videoRef])
}
