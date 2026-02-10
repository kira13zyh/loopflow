import { useCallback, useEffect, useRef } from 'react'
import { useSession } from '../../context/SessionContext'
import { usePlayer } from '../../context/PlayerContext'
import { YouTubePlayer } from './YouTubePlayer'
import { LocalPlayer } from './LocalPlayer'
import { Timeline } from './Timeline'
import { PlayerControls } from './PlayerControls'
import { CountdownOverlay } from './CountdownOverlay'
import { RecordingIndicator } from '../Recording/RecordingIndicator'
import { useAutoLoop } from '../../hooks/useAutoLoop'
import type { PlayerAdapter } from '../../types'

interface VideoPlayerProps {
  onError: (message: string) => void
  onAdapterChange?: (adapter: PlayerAdapter | null) => void
  onLocalVideoElement?: (el: HTMLVideoElement | null) => void
  onVideoAreaElement?: (el: HTMLDivElement | null) => void
  canRecord?: boolean
  recordingMode?: 'composite' | 'screen-composite' | 'webcam-only' | null
  onStartRecording?: () => void
  onStopRecording?: () => void
  isMobile?: boolean
}

export function VideoPlayer({
  onError,
  onAdapterChange,
  onLocalVideoElement,
  onVideoAreaElement,
  canRecord,
  recordingMode,
  onStartRecording,
  onStopRecording,
  isMobile,
}: VideoPlayerProps) {
  const { state, dispatch } = useSession()
  const player = usePlayer()
  const prevObjectUrlRef = useRef<string | null>(null)

  const handleAdapterReady = useCallback((newAdapter: PlayerAdapter) => {
    onAdapterChange?.(newAdapter)
  }, [onAdapterChange])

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

  // Sync playback settings to player
  useEffect(() => {
    if (!player) return
    player.setPlaybackRate(state.playback.speed)
  }, [player, state.playback.speed])

  useEffect(() => {
    if (!player) return
    player.setVolume(state.volume)
  }, [player, state.volume])

  // Section navigation: seek when active section changes
  const prevActiveSectionRef = useRef<string | null>(null)
  useEffect(() => {
    if (
      state.activeSectionId &&
      state.activeSectionId !== prevActiveSectionRef.current &&
      player
    ) {
      const section = state.sections.find(s => s.id === state.activeSectionId)
      if (section) {
        player.seekTo(section.startTime)
        player.play()
        dispatch({ type: 'SET_PLAYING', isPlaying: true })
      }
    }
    prevActiveSectionRef.current = state.activeSectionId
  }, [state.activeSectionId, state.sections, player, dispatch])

  // Auto-loop — all state lives in the hook now
  const activeSection = state.sections.find(s => s.id === state.activeSectionId) ?? null
  const { isInCountdown, countdownNumber } = useAutoLoop({
    player,
    isEnabled: state.playback.isAutoLoopEnabled,
    activeSection,
    currentTime: state.currentTime,
    pauseDuration: state.playback.pauseDuration,
  })

  // Click on video area to toggle play/pause
  function handleVideoClick() {
    if (!player) return
    if (state.isPlaying) {
      player.pause()
      dispatch({ type: 'SET_PLAYING', isPlaying: false })
    } else {
      player.play()
      dispatch({ type: 'SET_PLAYING', isPlaying: true })
    }
  }

  if (!state.video) return null

  const isMirrored = state.playback.isMirrored

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      <div
        ref={(el) => onVideoAreaElement?.(el)}
        className="flex-1 bg-black min-h-0 relative cursor-pointer"
        style={isMirrored ? { transform: 'scaleX(-1)' } : undefined}
        onClick={handleVideoClick}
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
            videoElementRef={onLocalVideoElement}
          />
        )}
        <RecordingIndicator />
      </div>

      <CountdownOverlay
        number={countdownNumber}
        visible={isInCountdown}
      />

      <div className="bg-black/50">
        <Timeline />
        <PlayerControls
          canRecord={canRecord ?? false}
          recordingMode={recordingMode ?? null}
          onStartRecording={onStartRecording}
          onStopRecording={onStopRecording}
          isMobile={isMobile}
        />
      </div>
    </div>
  )
}
