// --- Core Types ---

export type VideoSource =
  | { type: 'youtube'; url: string; videoId: string }
  | { type: 'local'; file: File; objectUrl: string }

export interface Section {
  id: string
  name: string
  startTime: number
  endTime: number
  color: string
}

export type PlaybackSpeed = 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 1.75 | 2

export const VALID_SPEEDS: PlaybackSpeed[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

export interface PlaybackSettings {
  speed: PlaybackSpeed
  isMirrored: boolean
  isAutoLoopEnabled: boolean
  pauseDuration: number
}

// --- Creation Mode ---

export type CreationMode =
  | { active: false }
  | { active: true; startTime: null }
  | { active: true; startTime: number }

// --- Session State ---

export interface SessionState {
  video: VideoSource | null
  videoTitle: string
  videoDuration: number

  sections: Section[]
  activeSectionId: string | null

  playback: PlaybackSettings
  isPlaying: boolean
  currentTime: number
  volume: number

  isFullscreen: boolean
  creationMode: CreationMode
  controlsVisible: boolean
}

// --- Exported Session (JSON schema) ---

export interface ExportedSession {
  version: number
  appName: string
  exportedAt: string
  video: {
    type: 'youtube'
    url: string
    videoId: string
    title: string
  }
  sections: Array<{
    id: string
    name: string
    startTime: number
    endTime: number
    color: string
  }>
  settings: {
    speed: number
    isMirrored: boolean
    isAutoLoopEnabled: boolean
    pauseDuration: number
  }
}

// --- Reducer Actions ---

export type SessionAction =
  | { type: 'LOAD_YOUTUBE_VIDEO'; url: string; videoId: string; title: string; duration: number }
  | { type: 'LOAD_LOCAL_VIDEO'; file: File; objectUrl: string; title: string; duration: number }
  | { type: 'UNLOAD_VIDEO' }
  | { type: 'ADD_SECTION'; section: Section }
  | { type: 'UPDATE_SECTION'; id: string; changes: Partial<Pick<Section, 'name' | 'startTime' | 'endTime'>> }
  | { type: 'DELETE_SECTION'; id: string }
  | { type: 'SET_ACTIVE_SECTION'; id: string | null }
  | { type: 'NAVIGATE_SECTION'; direction: 'next' | 'previous' }
  | { type: 'SET_SPEED'; speed: PlaybackSpeed }
  | { type: 'TOGGLE_MIRROR' }
  | { type: 'TOGGLE_AUTO_LOOP' }
  | { type: 'SET_PAUSE_DURATION'; duration: number }
  | { type: 'SET_PLAYING'; isPlaying: boolean }
  | { type: 'SET_CURRENT_TIME'; time: number }
  | { type: 'SET_VOLUME'; volume: number }
  | { type: 'TOGGLE_FULLSCREEN' }
  | { type: 'ENTER_CREATION_MODE' }
  | { type: 'SET_CREATION_START'; time: number }
  | { type: 'CANCEL_CREATION_MODE' }
  | { type: 'SET_CONTROLS_VISIBLE'; visible: boolean }
  | { type: 'IMPORT_SESSION'; data: ExportedSession }

// --- Player Adapter ---

export type PlayerEvent = 'ready' | 'playing' | 'paused' | 'ended' | 'error' | 'timeupdate'

export interface PlayerAdapter {
  play(): void
  pause(): void
  seekTo(seconds: number): void
  getCurrentTime(): number
  getDuration(): number
  setPlaybackRate(rate: number): void
  setVolume(volume: number): void
  destroy(): void
}

// --- Constants ---

export const MAX_FILE_SIZE = 500 * 1024 * 1024 // 500MB
