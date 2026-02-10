import { useRef, useCallback } from 'react'
import { useSession } from '../../context/SessionContext'
import { useLocalPlayer } from '../../hooks/useLocalPlayer'
import type { PlayerAdapter } from '../../types'

interface LocalPlayerProps {
  src: string
  fileName: string
  onAdapterReady: (adapter: PlayerAdapter) => void
  onError: (message: string) => void
  videoElementRef?: (el: HTMLVideoElement | null) => void
}

export function LocalPlayer({ src, fileName, onAdapterReady, onError, videoElementRef }: LocalPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { dispatch } = useSession()

  const handleReady = useCallback(
    (adapter: PlayerAdapter, duration: number) => {
      dispatch({
        type: 'LOAD_LOCAL_VIDEO',
        file: new File([], fileName),
        objectUrl: src,
        title: fileName,
        duration,
      })
      onAdapterReady(adapter)
    },
    [dispatch, fileName, src, onAdapterReady]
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

  useLocalPlayer({
    videoRef,
    src,
    onReady: handleReady,
    onError,
    onStateChange: handleStateChange,
    onTimeUpdate: handleTimeUpdate,
  })

  return (
    <video
      ref={(el) => {
        (videoRef as React.MutableRefObject<HTMLVideoElement | null>).current = el
        videoElementRef?.(el)
      }}
      src={src}
      className="w-full h-full object-contain"
    />
  )
}
