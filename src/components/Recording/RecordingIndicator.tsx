import { useSession } from '../../context/SessionContext'
import { formatTime } from '../../utils/time'

export function RecordingIndicator() {
  const { state } = useSession()

  if (state.recording.status !== 'recording') return null

  return (
    <div className="absolute top-3 right-3 flex items-center gap-2 bg-black/70 px-2.5 py-1 rounded-md z-10 pointer-events-none">
      <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-recording-pulse" />
      <span className="text-xs text-white font-mono">{formatTime(state.recording.duration)}</span>
    </div>
  )
}
