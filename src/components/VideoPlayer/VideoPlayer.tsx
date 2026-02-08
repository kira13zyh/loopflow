import { useState, useCallback, useEffect, useRef } from 'react'
import { useSession } from '../../context/SessionContext'
import { PlayerProvider } from '../../context/PlayerContext'
import { YouTubePlayer } from './YouTubePlayer'
import { LocalPlayer } from './LocalPlayer'
import type { PlayerAdapter } from '../../types'

interface VideoPlayerProps {
  onError: (message: string) => void
}

export function VideoPlayer({ onError }: VideoPlayerProps) {
  const { state } = useSession()
  const [adapter, setAdapter] = useState<PlayerAdapter | null>(null)
  const prevObjectUrlRef = useRef<string | null>(null)

  const handleAdapterReady = useCallback((newAdapter: PlayerAdapter) => {
    setAdapter(newAdapter)
  }, [])

  // Revoke previous object URL on unmount or video change
  useEffect(() => {
    if (state.video?.type === 'local') {
      prevObjectUrlRef.current = state.video.objectUrl
    }
    return () => {
      if (prevObjectUrlRef.current) {
        URL.revokeObjectURL(prevObjectUrlRef.current)
        prevObjectUrlRef.current = null
      }
    }
  }, [state.video])

  if (!state.video) return null

  const isMirrored = state.playback.isMirrored

  return (
    <PlayerProvider adapter={adapter}>
      <div className="relative flex-1 flex flex-col min-h-0">
        <div
          className="flex-1 bg-black min-h-0"
          style={isMirrored ? { transform: 'scaleX(-1)' } : undefined}
        >
          {state.video.type === 'youtube' && (
            <YouTubePlayer
              videoId={state.video.videoId}
              onAdapterReady={handleAdapterReady}
              onError={onError}
            />
          )}
          {state.video.type === 'local' && (
            <LocalPlayer
              src={state.video.objectUrl}
              fileName={state.videoTitle}
              onAdapterReady={handleAdapterReady}
              onError={onError}
            />
          )}
        </div>
      </div>
    </PlayerProvider>
  )
}
