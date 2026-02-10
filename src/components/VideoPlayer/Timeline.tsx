import { useRef, useCallback, useState, useEffect } from 'react'
import { v4 as uuid } from 'uuid'
import { useSession } from '../../context/SessionContext'
import { usePlayer } from '../../context/PlayerContext'
import { assignColor } from '../../utils/colors'
import { formatTime } from '../../utils/time'

const DRAG_THRESHOLD = 4 // pixels — below this counts as a click

export function Timeline() {
  const { state, dispatch } = useSession()
  const player = usePlayer()
  const trackRef = useRef<HTMLDivElement>(null)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [hoverX, setHoverX] = useState(0)

  // Scrub/drag state
  const isDraggingRef = useRef(false)
  const dragStartXRef = useRef(0)
  const didDragRef = useRef(false)
  const wasPlayingRef = useRef(false)

  const duration = state.videoDuration
  const progress = duration > 0 ? (state.currentTime / duration) * 100 : 0

  const calcTimeFromX = useCallback(
    (clientX: number) => {
      const track = trackRef.current
      if (!track || duration <= 0) return null
      const rect = track.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      return ratio * duration
    },
    [duration]
  )

  // Handle click (not drag) — set creation points or seek
  function handleTimelineClick(time: number) {
    if (state.creationMode.active) {
      if (state.creationMode.startTime === null) {
        dispatch({ type: 'SET_CREATION_START', time: Math.round(time) })
      } else {
        const startTime = state.creationMode.startTime
        const endTime = Math.round(time)
        if (endTime <= startTime) return

        const usedColors = state.sections.map(s => s.color)
        const section = {
          id: uuid(),
          name: `${formatTime(startTime)} - ${formatTime(endTime)}`,
          startTime,
          endTime,
          color: assignColor(usedColors),
        }
        dispatch({ type: 'ADD_SECTION', section })
        dispatch({ type: 'CANCEL_CREATION_MODE' })
      }
    } else {
      player?.seekTo(time)
      dispatch({ type: 'SET_CURRENT_TIME', time })
    }
  }

  // Mousedown: start tracking for potential drag
  function handleMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return // left click only
    e.preventDefault()
    isDraggingRef.current = true
    dragStartXRef.current = e.clientX
    didDragRef.current = false
    wasPlayingRef.current = state.isPlaying

    // Pause during scrub
    if (state.isPlaying && player) {
      player.pause()
      dispatch({ type: 'SET_PLAYING', isPlaying: false })
    }
  }

  // Global mousemove/mouseup for scrubbing
  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!isDraggingRef.current) return

      // Check if exceeded drag threshold
      if (!didDragRef.current && Math.abs(e.clientX - dragStartXRef.current) >= DRAG_THRESHOLD) {
        didDragRef.current = true
      }

      if (didDragRef.current) {
        const time = calcTimeFromX(e.clientX)
        if (time !== null && player) {
          player.seekTo(time)
          dispatch({ type: 'SET_CURRENT_TIME', time })
        }
      }
    }

    function handleMouseUp(e: MouseEvent) {
      if (!isDraggingRef.current) return
      isDraggingRef.current = false

      if (didDragRef.current) {
        // Was a drag — finalize scrub position
        const time = calcTimeFromX(e.clientX)
        if (time !== null && player) {
          player.seekTo(time)
          dispatch({ type: 'SET_CURRENT_TIME', time })
        }
        // Resume playing if was playing before scrub
        if (wasPlayingRef.current && player) {
          player.play()
          dispatch({ type: 'SET_PLAYING', isPlaying: true })
        }
      } else {
        // Was a click — handle as click action
        const time = calcTimeFromX(e.clientX)
        if (time !== null) {
          handleTimelineClick(time)
        }
        // Resume playing if was playing before
        if (wasPlayingRef.current && player) {
          player.play()
          dispatch({ type: 'SET_PLAYING', isPlaying: true })
        }
      }
    }

    // Touch events
    function handleTouchMove(e: TouchEvent) {
      if (!isDraggingRef.current) return
      const clientX = e.touches[0].clientX

      if (!didDragRef.current && Math.abs(clientX - dragStartXRef.current) >= DRAG_THRESHOLD) {
        didDragRef.current = true
      }

      if (didDragRef.current) {
        e.preventDefault()
        const time = calcTimeFromX(clientX)
        if (time !== null && player) {
          player.seekTo(time)
          dispatch({ type: 'SET_CURRENT_TIME', time })
        }
      }
    }

    function handleTouchEnd(e: TouchEvent) {
      if (!isDraggingRef.current) return
      isDraggingRef.current = false

      if (didDragRef.current) {
        const clientX = e.changedTouches[0].clientX
        const time = calcTimeFromX(clientX)
        if (time !== null && player) {
          player.seekTo(time)
          dispatch({ type: 'SET_CURRENT_TIME', time })
        }
        if (wasPlayingRef.current && player) {
          player.play()
          dispatch({ type: 'SET_PLAYING', isPlaying: true })
        }
      } else {
        const clientX = e.changedTouches[0].clientX
        const time = calcTimeFromX(clientX)
        if (time !== null) {
          handleTimelineClick(time)
        }
        if (wasPlayingRef.current && player) {
          player.play()
          dispatch({ type: 'SET_PLAYING', isPlaying: true })
        }
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }) // intentionally no deps — uses refs and latest state via closure

  function handleTouchStart(e: React.TouchEvent) {
    e.preventDefault()
    const clientX = e.touches[0].clientX
    isDraggingRef.current = true
    dragStartXRef.current = clientX
    didDragRef.current = false
    wasPlayingRef.current = state.isPlaying

    if (state.isPlaying && player) {
      player.pause()
      dispatch({ type: 'SET_PLAYING', isPlaying: false })
    }
  }

  function handleHoverMove(e: React.MouseEvent) {
    const time = calcTimeFromX(e.clientX)
    if (time !== null) {
      setHoverTime(time)
      const rect = trackRef.current!.getBoundingClientRect()
      setHoverX(e.clientX - rect.left)
    }
  }

  function handleMouseLeave() {
    setHoverTime(null)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && state.creationMode.active) {
      dispatch({ type: 'CANCEL_CREATION_MODE' })
    }
  }

  // Compute section marker rows (overlap stacking)
  const sectionRows: Array<{ section: typeof state.sections[0]; row: number }> = []
  const rowEnds: number[][] = [[]]
  for (const section of state.sections) {
    let placed = false
    for (let r = 0; r < rowEnds.length; r++) {
      const ends = rowEnds[r]
      if (ends.every(end => section.startTime >= end)) {
        ends.push(section.endTime)
        sectionRows.push({ section, row: r })
        placed = true
        break
      }
    }
    if (!placed) {
      rowEnds.push([section.endTime])
      sectionRows.push({ section, row: rowEnds.length - 1 })
    }
  }

  const isCreating = state.creationMode.active

  return (
    <div
      className="w-full px-2 py-1"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Creation mode banner */}
      {isCreating && (
        <div className="text-center text-xs text-[#4ECDC4] mb-1 flex items-center justify-center gap-2">
          <span>
            {state.creationMode.startTime === null
              ? 'Click timeline to set start point — drag to scrub/preview'
              : 'Click timeline to set end point'}
          </span>
          <span className="text-gray-500 text-[10px]">Press Escape to cancel</span>
        </div>
      )}

      {/* Timeline track */}
      <div
        ref={trackRef}
        className={`relative h-8 group ${
          isCreating ? 'ring-2 ring-[#4ECDC4] animate-pulse rounded' : ''
        }`}
        style={{ cursor: isCreating ? 'crosshair' : 'pointer' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleHoverMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        data-testid="timeline-track"
      >
        {/* Background track */}
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-1 bg-gray-600 rounded-full" />

        {/* Progress fill */}
        <div
          className="absolute top-1/2 -translate-y-1/2 h-1 bg-white rounded-full"
          style={{ width: `${progress}%` }}
          data-testid="timeline-progress"
        />

        {/* Section markers */}
        {sectionRows.map(({ section, row }) => {
          const left = duration > 0 ? (section.startTime / duration) * 100 : 0
          const width = duration > 0 ? ((section.endTime - section.startTime) / duration) * 100 : 0
          const isActive = section.id === state.activeSectionId
          return (
            <div
              key={section.id}
              className={`absolute rounded-sm ${isActive ? 'ring-1 ring-white' : ''}`}
              style={{
                left: `${left}%`,
                width: `${width}%`,
                height: '6px',
                bottom: `calc(50% + 4px + ${row * 9}px)`,
                backgroundColor: section.color,
                opacity: isActive ? 0.7 : 0.4,
              }}
              data-testid={`section-marker-${section.id}`}
            />
          )
        })}

        {/* Creation mode start marker */}
        {isCreating && state.creationMode.startTime !== null && duration > 0 && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-[#4ECDC4]"
            style={{ left: `${(state.creationMode.startTime / duration) * 100}%` }}
            data-testid="creation-start-marker"
          />
        )}

        {/* Playhead */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity -ml-1.5"
          style={{ left: `${progress}%` }}
        />

        {/* Hover tooltip */}
        {hoverTime !== null && (
          <div
            className="absolute -top-7 bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded -translate-x-1/2 pointer-events-none"
            style={{ left: `${hoverX}px` }}
          >
            {formatTime(hoverTime)}
          </div>
        )}
      </div>
    </div>
  )
}
