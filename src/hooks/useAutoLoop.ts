import { useRef, useState, useEffect, useCallback } from 'react'
import type { PlayerAdapter, Section } from '../types'

interface UseAutoLoopOptions {
  player: PlayerAdapter | null
  isEnabled: boolean
  activeSection: Section | null
  currentTime: number
  pauseDuration: number
}

export function useAutoLoop({
  player,
  isEnabled,
  activeSection,
  currentTime,
  pauseDuration,
}: UseAutoLoopOptions) {
  const [isInCountdown, setIsInCountdown] = useState(false)
  const [countdownNumber, setCountdownNumber] = useState<number | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const isInCountdownRef = useRef(false)

  // Use refs for values accessed inside timers to avoid stale closures
  const playerRef = useRef(player)
  playerRef.current = player
  const activeSectionRef = useRef(activeSection)
  activeSectionRef.current = activeSection
  const pauseDurationRef = useRef(pauseDuration)
  pauseDurationRef.current = pauseDuration

  const cancel = useCallback(() => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    isInCountdownRef.current = false
    setIsInCountdown(false)
    setCountdownNumber(null)
  }, [])

  // Cancel on disable
  useEffect(() => {
    if (!isEnabled) cancel()
  }, [isEnabled, cancel])

  // Cancel on section change
  useEffect(() => {
    cancel()
  }, [activeSection?.id, cancel])

  // Cleanup on unmount
  useEffect(() => cancel, [cancel])

  // Watch currentTime — only re-run when currentTime or isEnabled changes
  useEffect(() => {
    if (!isEnabled || !activeSectionRef.current || !playerRef.current || isInCountdownRef.current) return
    if (currentTime < activeSectionRef.current.endTime) return

    const p = playerRef.current
    const pd = pauseDurationRef.current

    isInCountdownRef.current = true
    setIsInCountdown(true)
    p.pause()

    const silentWait = Math.max(0, pd - 3) * 1000
    const timers: ReturnType<typeof setTimeout>[] = []

    timers.push(
      setTimeout(() => {
        setCountdownNumber(3)
      }, silentWait)
    )

    timers.push(
      setTimeout(() => {
        setCountdownNumber(2)
      }, silentWait + 1000)
    )

    timers.push(
      setTimeout(() => {
        setCountdownNumber(1)
      }, silentWait + 2000)
    )

    timers.push(
      setTimeout(() => {
        // Use refs to get latest values
        const currentPlayer = playerRef.current
        const currentSection = activeSectionRef.current
        if (currentPlayer && currentSection) {
          currentPlayer.seekTo(currentSection.startTime)
          currentPlayer.play()
        }
        isInCountdownRef.current = false
        setIsInCountdown(false)
        setCountdownNumber(null)
      }, silentWait + 3000)
    )

    timersRef.current = timers
    // No cleanup here — timers must survive re-renders from currentTime changes.
    // Cancellation is handled by the dedicated cancel() paths (disable, section change, unmount).
  }, [currentTime, isEnabled]) // eslint-disable-line react-hooks/exhaustive-deps

  return { isInCountdown, countdownNumber, cancel }
}
