import { useSession } from '../../context/SessionContext'
import { usePlayer } from '../../context/PlayerContext'
import { formatTime } from '../../utils/time'
import { VALID_SPEEDS, type PlaybackSpeed } from '../../types'

export function PlayerControls() {
  const { state, dispatch } = useSession()
  const player = usePlayer()

  function togglePlayPause() {
    if (state.isPlaying) {
      player?.pause()
      dispatch({ type: 'SET_PLAYING', isPlaying: false })
    } else {
      player?.play()
      dispatch({ type: 'SET_PLAYING', isPlaying: true })
    }
  }

  function handleSpeedChange(speed: PlaybackSpeed) {
    dispatch({ type: 'SET_SPEED', speed })
    player?.setPlaybackRate(speed)
  }

  function handleVolumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const volume = Number(e.target.value)
    dispatch({ type: 'SET_VOLUME', volume })
    player?.setVolume(volume)
  }

  function handleToggleMirror() {
    dispatch({ type: 'TOGGLE_MIRROR' })
  }

  function handleToggleAutoLoop() {
    dispatch({ type: 'TOGGLE_AUTO_LOOP' })
    // When toggling ON, seek to active section start
    if (!state.playback.isAutoLoopEnabled && state.activeSectionId) {
      const section = state.sections.find(s => s.id === state.activeSectionId)
      if (section && player) {
        player.seekTo(section.startTime)
        player.play()
        dispatch({ type: 'SET_PLAYING', isPlaying: true })
      }
    }
  }

  function handlePauseDurationChange(e: React.ChangeEvent<HTMLInputElement>) {
    dispatch({ type: 'SET_PAUSE_DURATION', duration: Number(e.target.value) })
  }

  return (
    <div className="bg-black/70 text-white flex items-center justify-between py-2 px-4 gap-2">
      {/* Left group */}
      <div className="flex items-center gap-3">
        <button
          onClick={togglePlayPause}
          className="text-lg w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
          aria-label={state.isPlaying ? 'Pause' : 'Play'}
        >
          {state.isPlaying ? '\u23F8' : '\u25B6'}
        </button>
        <span className="text-xs text-gray-300 whitespace-nowrap">
          {formatTime(state.currentTime)} / {formatTime(state.videoDuration)}
        </span>
      </div>

      {/* Center group */}
      <div className="flex items-center gap-2">
        {/* Speed selector */}
        <div className="flex items-center gap-0.5">
          {VALID_SPEEDS.map(speed => (
            <button
              key={speed}
              onClick={() => handleSpeedChange(speed)}
              className={`text-[10px] px-1.5 py-0.5 rounded transition-colors ${
                state.playback.speed === speed
                  ? 'bg-[#4ECDC4] text-gray-900 font-bold'
                  : 'bg-gray-700/50 text-gray-400 hover:text-white'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>

        {/* Mirror toggle */}
        <button
          onClick={handleToggleMirror}
          className={`text-xs px-2 py-1 rounded transition-colors ${
            state.playback.isMirrored
              ? 'bg-[#7EEEE6] text-gray-900 font-bold'
              : 'bg-gray-700/50 text-gray-400 hover:text-white'
          }`}
        >
          Mirror
        </button>

        {/* Auto-loop toggle */}
        <button
          onClick={handleToggleAutoLoop}
          className={`text-xs px-2 py-1 rounded transition-colors ${
            state.playback.isAutoLoopEnabled
              ? 'bg-[#7EEEE6] text-gray-900 font-bold'
              : 'bg-gray-700/50 text-gray-400 hover:text-white'
          }`}
        >
          Loop
        </button>

        {/* Pause duration */}
        {state.playback.isAutoLoopEnabled && (
          <div className="flex items-center gap-1">
            <label className="text-[10px] text-gray-400">Pause(s)</label>
            <input
              type="number"
              min={0}
              max={30}
              step={1}
              value={state.playback.pauseDuration}
              onChange={handlePauseDurationChange}
              className="w-10 bg-gray-800 border border-gray-600 rounded text-xs text-center py-0.5"
            />
          </div>
        )}
      </div>

      {/* Right group */}
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={100}
          value={state.volume}
          onChange={handleVolumeChange}
          className="w-20 h-1 accent-white"
          aria-label="Volume"
        />
        <button
          onClick={() => dispatch({ type: 'TOGGLE_FULLSCREEN' })}
          className="text-xs px-2 py-1 bg-gray-700/50 text-gray-400 hover:text-white rounded transition-colors"
        >
          Fullscreen
        </button>
      </div>
    </div>
  )
}
