import { useRef, useCallback } from 'react'
import { useSession } from '../../context/SessionContext'
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer'
import type { PlayerAdapter } from '../../types'

interface YouTubePlayerProps {
  videoId: string
  onAdapterReady: (adapter: PlayerAdapter) => void
  onError: (message: string) => void
}

export function YouTubePlayer({ videoId, onAdapterReady, onError }: YouTubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { dispatch } = useSession()

  const handleReady = useCallback(
    (adapter: PlayerAdapter, duration: number, title: string) => {
      dispatch({
        type: 'LOAD_YOUTUBE_VIDEO',
        url: `https://www.youtube.com/watch?v=${videoId}`,
        videoId,
        title,
        duration,
      })
      onAdapterReady(adapter)
    },
    [dispatch, videoId, onAdapterReady]
  )

  const handleStateChange = useCallback(
    (isPlaying: boolean) => {
      dispatch({ type: 'SET_PLAYING', isPlaying })
    },
    [dispatch]
  )

  const handleTimeUpdate = useCallback(
    (time: number) => {
      dispatch({ type: 'SET_CURRENT_TIME', time })
    },
    [dispatch]
  )

  useYouTubePlayer({
    containerRef,
    videoId,
    onReady: handleReady,
    onError,
    onStateChange: handleStateChange,
    onTimeUpdate: handleTimeUpdate,
  })

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
    />
  )
}
