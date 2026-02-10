import { createContext, useContext, useReducer, type ReactNode, type Dispatch } from 'react'
import type { SessionState, SessionAction, PlaybackSpeed } from '../types'
import { VALID_SPEEDS } from '../types'

export const INITIAL_STATE: SessionState = {
  video: null,
  videoTitle: '',
  videoDuration: 0,

  sections: [],
  activeSectionId: null,

  playback: {
    speed: 1,
    isMirrored: false,
    isAutoLoopEnabled: false,
    pauseDuration: 3,
  },
  isPlaying: false,
  currentTime: 0,
  volume: 80,

  creationMode: { active: false },
  controlsVisible: true,

  webcam: {
    isEnabled: false,
    isMirrored: true,
    permission: 'prompt',
    deviceId: null,
    errorMessage: null,
  },
  recording: {
    status: 'idle',
    startedAt: null,
    duration: 0,
    blobUrl: null,
    fileName: null,
    mode: null,
  },
}

const DEFAULT_PLAYBACK = INITIAL_STATE.playback

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'LOAD_YOUTUBE_VIDEO':
      return {
        ...INITIAL_STATE,
        video: { type: 'youtube', url: action.url, videoId: action.videoId },
        videoTitle: action.title,
        videoDuration: action.duration,
      }

    case 'LOAD_LOCAL_VIDEO':
      return {
        ...INITIAL_STATE,
        video: { type: 'local', file: action.file, objectUrl: action.objectUrl },
        videoTitle: action.title,
        videoDuration: action.duration,
      }

    case 'UNLOAD_VIDEO':
      return INITIAL_STATE

    case 'ADD_SECTION': {
      const sections = [...state.sections, action.section].sort((a, b) => a.startTime - b.startTime)
      return { ...state, sections, activeSectionId: action.section.id }
    }

    case 'UPDATE_SECTION': {
      const sections = state.sections
        .map(s => (s.id === action.id ? { ...s, ...action.changes } : s))
        .sort((a, b) => a.startTime - b.startTime)
      return { ...state, sections }
    }

    case 'DELETE_SECTION': {
      const sections = state.sections.filter(s => s.id !== action.id)
      const activeSectionId = state.activeSectionId === action.id ? null : state.activeSectionId
      return { ...state, sections, activeSectionId }
    }

    case 'SET_ACTIVE_SECTION':
      return {
        ...state,
        activeSectionId: action.id,
        playback: { ...state.playback, isAutoLoopEnabled: false },
      }

    case 'NAVIGATE_SECTION': {
      if (state.sections.length === 0) return { ...state, activeSectionId: null }
      if (state.activeSectionId === null) return { ...state, activeSectionId: state.sections[0].id }

      const currentIndex = state.sections.findIndex(s => s.id === state.activeSectionId)
      let nextIndex: number
      if (action.direction === 'next') {
        nextIndex = (currentIndex + 1) % state.sections.length
      } else {
        nextIndex = (currentIndex - 1 + state.sections.length) % state.sections.length
      }
      return { ...state, activeSectionId: state.sections[nextIndex].id }
    }

    case 'SET_SPEED':
      return { ...state, playback: { ...state.playback, speed: action.speed } }

    case 'TOGGLE_MIRROR':
      return { ...state, playback: { ...state.playback, isMirrored: !state.playback.isMirrored } }

    case 'TOGGLE_AUTO_LOOP':
      return { ...state, playback: { ...state.playback, isAutoLoopEnabled: !state.playback.isAutoLoopEnabled } }

    case 'SET_PAUSE_DURATION': {
      const duration = Math.max(0, Math.min(30, Math.round(action.duration)))
      return { ...state, playback: { ...state.playback, pauseDuration: duration } }
    }

    case 'SET_PLAYING':
      return { ...state, isPlaying: action.isPlaying }

    case 'SET_CURRENT_TIME':
      return { ...state, currentTime: action.time }

    case 'SET_VOLUME':
      return { ...state, volume: action.volume }

    case 'ENTER_CREATION_MODE':
      return {
        ...state,
        creationMode: { active: true, startTime: null },
        playback: { ...state.playback, isAutoLoopEnabled: false },
      }

    case 'SET_CREATION_START':
      return { ...state, creationMode: { active: true, startTime: action.time } }

    case 'CANCEL_CREATION_MODE':
      return { ...state, creationMode: { active: false } }

    case 'SET_CONTROLS_VISIBLE':
      return { ...state, controlsVisible: action.visible }

    case 'IMPORT_SESSION': {
      const { data } = action
      const speed = VALID_SPEEDS.includes(data.settings.speed as PlaybackSpeed)
        ? (data.settings.speed as PlaybackSpeed)
        : 1
      const pauseDuration = Math.max(3, Math.min(30, Math.round(data.settings.pauseDuration ?? 3)))
      return {
        ...INITIAL_STATE,
        video: { type: 'youtube', url: data.video.url, videoId: data.video.videoId },
        videoTitle: data.video.title,
        sections: data.sections,
        activeSectionId: data.sections.length > 0 ? data.sections[0].id : null,
        playback: {
          ...DEFAULT_PLAYBACK,
          speed,
          isMirrored: data.settings.isMirrored ?? false,
          isAutoLoopEnabled: data.settings.isAutoLoopEnabled ?? false,
          pauseDuration,
        },
      }
    }

    // --- Webcam ---
    case 'TOGGLE_WEBCAM':
      return { ...state, webcam: { ...state.webcam, isEnabled: !state.webcam.isEnabled } }

    case 'SET_WEBCAM_PERMISSION':
      return {
        ...state,
        webcam: {
          ...state.webcam,
          permission: action.permission,
          errorMessage: action.errorMessage ?? null,
        },
      }

    case 'SET_WEBCAM_MIRRORED':
      return { ...state, webcam: { ...state.webcam, isMirrored: action.isMirrored } }

    case 'SET_WEBCAM_DEVICE':
      return { ...state, webcam: { ...state.webcam, deviceId: action.deviceId } }

    // --- Recording ---
    case 'SET_RECORDING_STATUS':
      return { ...state, recording: { ...state.recording, status: action.status } }

    case 'SET_RECORDING_STARTED':
      return {
        ...state,
        recording: { ...state.recording, status: 'recording', startedAt: action.startedAt, mode: action.mode, duration: 0 },
      }

    case 'SET_RECORDING_DURATION':
      return { ...state, recording: { ...state.recording, duration: action.duration } }

    case 'SET_RECORDING_BLOB':
      return {
        ...state,
        recording: { ...state.recording, status: 'done', blobUrl: action.blobUrl, fileName: action.fileName },
      }

    case 'CLEAR_RECORDING':
      return { ...state, recording: INITIAL_STATE.recording }

    default:
      return state
  }
}

interface SessionContextValue {
  state: SessionState
  dispatch: Dispatch<SessionAction>
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, INITIAL_STATE)
  return (
    <SessionContext.Provider value={{ state, dispatch }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext)
  if (!ctx) {
    throw new Error('useSession must be used within a SessionProvider')
  }
  return ctx
}
