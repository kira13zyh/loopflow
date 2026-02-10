import { useCallback } from 'react'
import { useSession } from '../../context/SessionContext'
import type { RefObject, MutableRefObject } from 'react'

interface WebcamFeedProps {
  videoRef: RefObject<HTMLVideoElement | null>
  streamRef: RefObject<MediaStream | null>
  retryPermission: () => void
}

export function WebcamFeed({ videoRef, streamRef, retryPermission }: WebcamFeedProps) {
  const { state, dispatch } = useSession()
  const { permission, isMirrored, errorMessage } = state.webcam

  // Callback ref: when the <video> element mounts, attach the stream
  const setVideoRef = useCallback((el: HTMLVideoElement | null) => {
    (videoRef as MutableRefObject<HTMLVideoElement | null>).current = el
    if (el && streamRef.current) {
      el.srcObject = streamRef.current
    }
  }, [videoRef, streamRef])

  if (permission === 'prompt') {
    return (
      <div className="flex-1 bg-gray-900 flex items-center justify-center min-h-0">
        <button
          onClick={() => dispatch({ type: 'TOGGLE_WEBCAM' })}
          className="text-gray-400 hover:text-white transition-colors text-sm px-4 py-2 border border-gray-600 rounded-md hover:border-gray-400"
        >
          Click to enable camera
        </button>
      </div>
    )
  }

  if (permission === 'denied') {
    return (
      <div className="flex-1 bg-gray-900 flex items-center justify-center min-h-0">
        <div className="text-center px-4">
          <p className="text-red-400 text-sm mb-2">Camera access denied</p>
          <p className="text-gray-500 text-xs">
            Allow camera access in your browser settings, then click retry.
          </p>
          <button
            onClick={retryPermission}
            className="mt-3 text-xs px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (permission === 'error') {
    return (
      <div className="flex-1 bg-gray-900 flex items-center justify-center min-h-0">
        <div className="text-center px-4">
          <p className="text-red-400 text-sm mb-1">Camera error</p>
          <p className="text-gray-500 text-xs mb-3">{errorMessage || 'Unknown error'}</p>
          <button
            onClick={retryPermission}
            className="text-xs px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-black min-h-0 relative">
      <video
        ref={setVideoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-contain"
        style={isMirrored ? { transform: 'scaleX(-1)' } : undefined}
      />
      <div className="absolute top-2 left-2 bg-black/60 text-[10px] text-gray-400 px-1.5 py-0.5 rounded">
        Webcam
      </div>
    </div>
  )
}
