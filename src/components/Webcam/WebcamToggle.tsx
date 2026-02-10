import { useSession } from '../../context/SessionContext'

export function WebcamToggle() {
  const { state, dispatch } = useSession()

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => dispatch({ type: 'TOGGLE_WEBCAM' })}
        className={`text-xs px-2 py-1 rounded transition-colors ${
          state.webcam.isEnabled
            ? 'bg-[#7EEEE6] text-gray-900 font-bold'
            : 'bg-gray-700/50 text-gray-400 hover:text-white'
        }`}
      >
        Webcam
      </button>

      {state.webcam.isEnabled && (
        <button
          onClick={() => dispatch({ type: 'SET_WEBCAM_MIRRORED', isMirrored: !state.webcam.isMirrored })}
          className={`text-[10px] px-1.5 py-1 rounded transition-colors ${
            state.webcam.isMirrored
              ? 'bg-[#7EEEE6] text-gray-900 font-bold'
              : 'bg-gray-700/50 text-gray-400 hover:text-white'
          }`}
          title="Mirror webcam"
        >
          Cam Mirror
        </button>
      )}
    </div>
  )
}
