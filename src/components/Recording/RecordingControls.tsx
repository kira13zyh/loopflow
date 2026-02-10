import { useSession } from '../../context/SessionContext'
import { formatTime } from '../../utils/time'

interface RecordingControlsProps {
  canRecord: boolean
  recordingMode: 'composite' | 'screen-composite' | 'webcam-only' | null
  onStart: () => void
  onStop: () => void
}

export function RecordingControls({ canRecord, recordingMode, onStart, onStop }: RecordingControlsProps) {
  const { state, dispatch } = useSession()
  const { status, duration, blobUrl, fileName } = state.recording

  if (status === 'stopping') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-gray-400">Processing...</span>
      </div>
    )
  }

  if (status === 'done' && blobUrl) {
    return (
      <div className="flex items-center gap-2">
        <a
          href={blobUrl}
          download={fileName ?? 'recording.webm'}
          className="text-xs px-2 py-1 bg-[#4ECDC4] text-gray-900 font-bold rounded hover:bg-[#45b7b0] transition-colors"
        >
          Download
        </a>
        <button
          onClick={() => {
            if (blobUrl) URL.revokeObjectURL(blobUrl)
            dispatch({ type: 'CLEAR_RECORDING' })
          }}
          className="text-xs px-2 py-1 bg-gray-700/50 text-gray-400 hover:text-white rounded transition-colors"
        >
          New Recording
        </button>
      </div>
    )
  }

  if (status === 'recording') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-recording-pulse" />
        <span className="text-xs text-red-400 font-mono">{formatTime(duration)}</span>
        <button
          onClick={onStop}
          className="text-xs px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded transition-colors"
        >
          Stop
        </button>
      </div>
    )
  }

  // Idle
  if (!canRecord) {
    return (
      <div className="flex items-center gap-1">
        <button
          disabled
          className="text-xs px-2 py-1 bg-gray-700/30 text-gray-600 rounded cursor-not-allowed"
          title="Enable webcam to record"
        >
          Record
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={onStart}
        className="flex items-center gap-1.5 text-xs px-2 py-1 bg-gray-700/50 text-gray-300 hover:text-white rounded transition-colors hover:bg-red-600/70"
      >
        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
        Record
      </button>
      {recordingMode === 'webcam-only' && (
        <span className="text-[10px] text-gray-500">(webcam only)</span>
      )}
    </div>
  )
}
