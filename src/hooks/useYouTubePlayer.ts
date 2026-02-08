import { useEffect, useRef } from 'react'
import type { PlayerAdapter } from '../types'
import { mapYouTubeError } from '../utils/youtubeErrors'

interface UseYouTubePlayerOptions {
  containerRef: React.RefObject<HTMLDivElement | null>
  videoId: string
  onReady: (adapter: PlayerAdapter, duration: number, title: string) => void
  onError: (message: string) => void
  onStateChange: (isPlaying: boolean) => void
  onTimeUpdate: (time: number) => void
}

function loadYouTubeAPI(): Promise<void> {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve()
      return
    }

    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]')
    if (existingScript) {
      // Script is loading, wait for the callback
      const prevCallback = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.()
        resolve()
      }
      return
    }

    window.onYouTubeIframeAPIReady = () => resolve()
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(script)
  })
}

export function useYouTubePlayer({
  containerRef,
  videoId,
  onReady,
  onError,
  onStateChange,
  onTimeUpdate,
}: UseYouTubePlayerOptions): void {
  const playerRef = useRef<YT.Player | null>(null)
  const rafRef = useRef<number>(0)
  const callbacksRef = useRef({ onReady, onError, onStateChange, onTimeUpdate })

  // Keep callbacks fresh without re-triggering effect
  callbacksRef.current = { onReady, onError, onStateChange, onTimeUpdate }

  useEffect(() => {
    if (!containerRef.current) return

    let destroyed = false

    // Create a child div for the player (YouTube replaces the element)
    const playerDiv = document.createElement('div')
    containerRef.current.appendChild(playerDiv)

    function startTimePolling(player: YT.Player) {
      function poll() {
        if (destroyed) return
        try {
          callbacksRef.current.onTimeUpdate(player.getCurrentTime())
        } catch {
          // Player may be destroyed
        }
        rafRef.current = requestAnimationFrame(poll)
      }
      rafRef.current = requestAnimationFrame(poll)
    }

    loadYouTubeAPI().then(() => {
      if (destroyed) return

      const player = new YT.Player(playerDiv, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          enablejsapi: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            if (destroyed) return
            playerRef.current = player

            const adapter: PlayerAdapter = {
              play: () => player.playVideo(),
              pause: () => player.pauseVideo(),
              seekTo: (seconds: number) => player.seekTo(seconds, true),
              getCurrentTime: () => player.getCurrentTime(),
              getDuration: () => player.getDuration(),
              setPlaybackRate: (rate: number) => player.setPlaybackRate(rate),
              setVolume: (volume: number) => player.setVolume(volume),
              destroy: () => player.destroy(),
            }

            const duration = player.getDuration()
            let title = videoId
            try {
              const data = player.getVideoData()
              if (data?.title) title = data.title
            } catch {
              // getVideoData may not be available immediately
            }

            startTimePolling(player)
            callbacksRef.current.onReady(adapter, duration, title)
          },
          onStateChange: (event: YT.OnStateChangeEvent) => {
            if (destroyed) return
            callbacksRef.current.onStateChange(event.data === 1) // 1 = PLAYING
          },
          onError: (event: YT.OnErrorEvent) => {
            if (destroyed) return
            callbacksRef.current.onError(mapYouTubeError(event.data))
          },
        },
      })
    })

    return () => {
      destroyed = true
      cancelAnimationFrame(rafRef.current)
      try {
        playerRef.current?.destroy()
      } catch {
        // Player may already be destroyed
      }
      playerRef.current = null
    }
  }, [videoId, containerRef])
}
