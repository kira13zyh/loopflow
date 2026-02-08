import { createContext, useContext, type ReactNode } from 'react'
import type { PlayerAdapter } from '../types'

const PlayerContext = createContext<PlayerAdapter | null>(null)

export function PlayerProvider({
  adapter,
  children,
}: {
  adapter: PlayerAdapter | null
  children: ReactNode
}) {
  return (
    <PlayerContext.Provider value={adapter}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer(): PlayerAdapter | null {
  return useContext(PlayerContext)
}
