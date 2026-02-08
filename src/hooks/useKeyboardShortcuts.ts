import { useEffect } from 'react'
import type { PlayerAdapter, SessionState, SessionAction } from '../types'
import type { Dispatch } from 'react'

interface UseKeyboardShortcutsOptions {
  state: SessionState
  dispatch: Dispatch<SessionAction>
  player: PlayerAdapter | null
}

export function useKeyboardShortcuts({ state, dispatch, player }: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          if (state.isPlaying) {
            player?.pause()
            dispatch({ type: 'SET_PLAYING', isPlaying: false })
          } else {
            player?.play()
            dispatch({ type: 'SET_PLAYING', isPlaying: true })
          }
          break

        case 'ArrowRight':
          e.preventDefault()
          dispatch({ type: 'NAVIGATE_SECTION', direction: 'next' })
          break

        case 'ArrowLeft':
          e.preventDefault()
          dispatch({ type: 'NAVIGATE_SECTION', direction: 'previous' })
          break

        case 'KeyM':
          dispatch({ type: 'TOGGLE_MIRROR' })
          break

        case 'Escape':
          if (state.creationMode.active) {
            dispatch({ type: 'CANCEL_CREATION_MODE' })
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.isPlaying, state.creationMode.active, player, dispatch])
}
