import { useState, useCallback } from 'react'
import { useSession } from '../../context/SessionContext'
import { PlayerProvider } from '../../context/PlayerContext'
import { YouTubePlayer } from './YouTubePlayer'
import type { PlayerAdapter } from '../../types'

interface VideoPlayerProps {
  onError: (message: string) => void
}

export function VideoPlayer({ onError }: VideoPlayerProps) {
  const { state } = useSession()
  const [adapter, setAdapter] = useState<PlayerAdapter | null>(null)

  const handleAdapterReady = useCallback((newAdapter: PlayerAdapter) => {
    setAdapter(newAdapter)
  }, [])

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
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              Local player coming soon
            </div>
          )}
        </div>
      </div>
    </PlayerProvider>
  )
}
