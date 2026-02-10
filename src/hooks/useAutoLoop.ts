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
    p.pause()

    // 0s → instant loop, no countdown
    // 1-3s → show that many countdown numbers (e.g. 2s → "2", "1")
    // 4+s → silent wait, then 3-2-1
    const countdownDigits = Math.min(pd, 3)
    const silentWait = Math.max(0, pd - countdownDigits) * 1000
    const totalDuration = pd * 1000

    if (pd === 0) {
      // Instant loop — no countdown display
      const currentPlayer = playerRef.current
      const currentSection = activeSectionRef.current
      if (currentPlayer && currentSection) {
        currentPlayer.seekTo(currentSection.startTime)
        currentPlayer.play()
      }
      isInCountdownRef.current = false
      return
    }

    setIsInCountdown(true)
    const timers: ReturnType<typeof setTimeout>[] = []

    // Schedule countdown digits: e.g. countdownDigits=2 → show "2" then "1"
    for (let i = countdownDigits; i >= 1; i--) {
      const delay = silentWait + (countdownDigits - i) * 1000
      timers.push(
        setTimeout(() => {
          setCountdownNumber(i)
        }, delay)
      )
    }

    // Restart after full duration
    timers.push(
      setTimeout(() => {
        const currentPlayer = playerRef.current
        const currentSection = activeSectionRef.current
        if (currentPlayer && currentSection) {
          currentPlayer.seekTo(currentSection.startTime)
          currentPlayer.play()
        }
        isInCountdownRef.current = false
        setIsInCountdown(false)
        setCountdownNumber(null)
      }, totalDuration)
    )

    timersRef.current = timers
    // No cleanup here — timers must survive re-renders from currentTime changes.
    // Cancellation is handled by the dedicated cancel() paths (disable, section change, unmount).
  }, [currentTime, isEnabled]) // eslint-disable-line react-hooks/exhaustive-deps

  return { isInCountdown, countdownNumber, cancel }
}
