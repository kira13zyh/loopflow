import { useState, useEffect, useRef, useCallback } from 'react'

interface UseAutoHideOptions {
  containerRef: React.RefObject<HTMLElement | null>
  timeout?: number
  enabled?: boolean
}

export function useAutoHide({ containerRef, timeout = 3000, enabled = true }: UseAutoHideOptions) {
  const [visible, setVisible] = useState(true)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const resetTimer = useCallback(() => {
    setVisible(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setVisible(false), timeout)
  }, [timeout])

  const onMouseMove = useCallback(() => {
    if (!enabled) return
    resetTimer()
  }, [enabled, resetTimer])

  useEffect(() => {
    if (!enabled) {
      setVisible(true)
      return
    }

    const container = containerRef.current
    if (!container) return

    function handleMouseLeave() {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setVisible(false), timeout)
    }

    container.addEventListener('mouseleave', handleMouseLeave)
    resetTimer()

    return () => {
      container.removeEventListener('mouseleave', handleMouseLeave)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [enabled, containerRef, timeout, resetTimer])

  return { visible: !enabled || visible, onMouseMove }
}
