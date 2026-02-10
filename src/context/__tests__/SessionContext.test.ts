import { describe, it, expect } from 'vitest'
import { sessionReducer, INITIAL_STATE } from '../SessionContext'
import type { SessionState, Section, ExportedSession } from '../../types'

function makeSection(overrides: Partial<Section> = {}): Section {
  return {
    id: 'section-1',
    name: '0:10 - 0:30',
    startTime: 10,
    endTime: 30,
    color: '#FF6B6B',
    ...overrides,
  }
}

function stateWithVideo(overrides: Partial<SessionState> = {}): SessionState {
  return {
    ...INITIAL_STATE,
    video: { type: 'youtube', url: 'https://youtube.com/watch?v=abc', videoId: 'abc' },
    videoTitle: 'Test Video',
    videoDuration: 300,
    ...overrides,
  }
}

describe('sessionReducer', () => {
  it('returns current state for unknown action', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = sessionReducer(INITIAL_STATE, { type: 'UNKNOWN' } as any)
    expect(result).toBe(INITIAL_STATE)
  })

  describe('LOAD_YOUTUBE_VIDEO', () => {
    it('sets video source and resets state', () => {
      const result = sessionReducer(INITIAL_STATE, {
        type: 'LOAD_YOUTUBE_VIDEO',
        url: 'https://youtube.com/watch?v=abc',
        videoId: 'abc',
        title: 'My Video',
        duration: 240,
      })
      expect(result.video).toEqual({ type: 'youtube', url: 'https://youtube.com/watch?v=abc', videoId: 'abc' })
      expect(result.videoTitle).toBe('My Video')
      expect(result.videoDuration).toBe(240)
      expect(result.sections).toEqual([])
      expect(result.playback.speed).toBe(1)
    })
  })

  describe('LOAD_LOCAL_VIDEO', () => {
    it('sets video source and resets state', () => {
      const file = new File([''], 'dance.mp4', { type: 'video/mp4' })
      const result = sessionReducer(INITIAL_STATE, {
        type: 'LOAD_LOCAL_VIDEO',
        file,
        objectUrl: 'blob:http://localhost/abc',
        title: 'dance.mp4',
        duration: 180,
      })
      expect(result.video).toEqual({ type: 'local', file, objectUrl: 'blob:http://localhost/abc' })
      expect(result.videoTitle).toBe('dance.mp4')
      expect(result.videoDuration).toBe(180)
    })
  })

  describe('UNLOAD_VIDEO', () => {
    it('resets to initial state', () => {
      const state = stateWithVideo({ sections: [makeSection()] })
      const result = sessionReducer(state, { type: 'UNLOAD_VIDEO' })
      expect(result).toEqual(INITIAL_STATE)
    })
  })

  describe('ADD_SECTION', () => {
    it('appends section and sorts by startTime', () => {
      const s1 = makeSection({ id: 's1', startTime: 30, endTime: 50 })
      const s2 = makeSection({ id: 's2', startTime: 10, endTime: 25 })
      let state = stateWithVideo()
      state = sessionReducer(state, { type: 'ADD_SECTION', section: s1 })
      state = sessionReducer(state, { type: 'ADD_SECTION', section: s2 })
      expect(state.sections[0].id).toBe('s2')
      expect(state.sections[1].id).toBe('s1')
    })

    it('sets new section as active', () => {
      const section = makeSection({ id: 's1' })
      const state = sessionReducer(stateWithVideo(), { type: 'ADD_SECTION', section })
      expect(state.activeSectionId).toBe('s1')
    })
  })

  describe('UPDATE_SECTION', () => {
    it('updates section properties', () => {
      const section = makeSection({ id: 's1', name: 'Old Name' })
      const state = stateWithVideo({ sections: [section], activeSectionId: 's1' })
      const result = sessionReducer(state, {
        type: 'UPDATE_SECTION',
        id: 's1',
        changes: { name: 'New Name' },
      })
      expect(result.sections[0].name).toBe('New Name')
    })

    it('re-sorts sections after time update', () => {
      const s1 = makeSection({ id: 's1', startTime: 10, endTime: 30 })
      const s2 = makeSection({ id: 's2', startTime: 40, endTime: 60 })
      const state = stateWithVideo({ sections: [s1, s2] })
      const result = sessionReducer(state, {
        type: 'UPDATE_SECTION',
        id: 's2',
        changes: { startTime: 5 },
      })
      expect(result.sections[0].id).toBe('s2')
      expect(result.sections[1].id).toBe('s1')
    })
  })

  describe('DELETE_SECTION', () => {
    it('removes section and clears activeSectionId if it was active', () => {
      const section = makeSection({ id: 's1' })
      const state = stateWithVideo({ sections: [section], activeSectionId: 's1' })
      const result = sessionReducer(state, { type: 'DELETE_SECTION', id: 's1' })
      expect(result.sections).toHaveLength(0)
      expect(result.activeSectionId).toBeNull()
    })

    it('does not clear activeSectionId for a different section', () => {
      const s1 = makeSection({ id: 's1', startTime: 10 })
      const s2 = makeSection({ id: 's2', startTime: 30 })
      const state = stateWithVideo({ sections: [s1, s2], activeSectionId: 's1' })
      const result = sessionReducer(state, { type: 'DELETE_SECTION', id: 's2' })
      expect(result.sections).toHaveLength(1)
      expect(result.activeSectionId).toBe('s1')
    })
  })

  describe('SET_ACTIVE_SECTION', () => {
    it('updates id and disables auto-loop', () => {
      const section = makeSection({ id: 's1' })
      const state = stateWithVideo({
        sections: [section],
        playback: { ...INITIAL_STATE.playback, isAutoLoopEnabled: true },
      })
      const result = sessionReducer(state, { type: 'SET_ACTIVE_SECTION', id: 's1' })
      expect(result.activeSectionId).toBe('s1')
      expect(result.playback.isAutoLoopEnabled).toBe(false)
    })
  })

  describe('NAVIGATE_SECTION', () => {
    const s1 = makeSection({ id: 's1', startTime: 10, endTime: 30 })
    const s2 = makeSection({ id: 's2', startTime: 40, endTime: 60 })
    const s3 = makeSection({ id: 's3', startTime: 70, endTime: 90 })

    it('next wraps from last to first', () => {
      const state = stateWithVideo({ sections: [s1, s2, s3], activeSectionId: 's3' })
      const result = sessionReducer(state, { type: 'NAVIGATE_SECTION', direction: 'next' })
      expect(result.activeSectionId).toBe('s1')
    })

    it('previous wraps from first to last', () => {
      const state = stateWithVideo({ sections: [s1, s2, s3], activeSectionId: 's1' })
      const result = sessionReducer(state, { type: 'NAVIGATE_SECTION', direction: 'previous' })
      expect(result.activeSectionId).toBe('s3')
    })

    it('returns null when no sections', () => {
      const state = stateWithVideo({ sections: [] })
      const result = sessionReducer(state, { type: 'NAVIGATE_SECTION', direction: 'next' })
      expect(result.activeSectionId).toBeNull()
    })

    it('selects first section when no active section', () => {
      const state = stateWithVideo({ sections: [s1, s2], activeSectionId: null })
      const result = sessionReducer(state, { type: 'NAVIGATE_SECTION', direction: 'next' })
      expect(result.activeSectionId).toBe('s1')
    })

    it('preserves auto-loop enabled state', () => {
      const state = stateWithVideo({
        sections: [s1, s2],
        activeSectionId: 's1',
        playback: { ...INITIAL_STATE.playback, isAutoLoopEnabled: true },
      })
      const result = sessionReducer(state, { type: 'NAVIGATE_SECTION', direction: 'next' })
      expect(result.playback.isAutoLoopEnabled).toBe(true)
    })
  })

  describe('SET_SPEED', () => {
    it('updates speed', () => {
      const result = sessionReducer(INITIAL_STATE, { type: 'SET_SPEED', speed: 0.75 })
      expect(result.playback.speed).toBe(0.75)
    })
  })

  describe('TOGGLE_MIRROR', () => {
    it('flips isMirrored', () => {
      const result = sessionReducer(INITIAL_STATE, { type: 'TOGGLE_MIRROR' })
      expect(result.playback.isMirrored).toBe(true)
      const result2 = sessionReducer(result, { type: 'TOGGLE_MIRROR' })
      expect(result2.playback.isMirrored).toBe(false)
    })
  })

  describe('TOGGLE_AUTO_LOOP', () => {
    it('flips isAutoLoopEnabled', () => {
      const result = sessionReducer(INITIAL_STATE, { type: 'TOGGLE_AUTO_LOOP' })
      expect(result.playback.isAutoLoopEnabled).toBe(true)
    })
  })

  describe('SET_PAUSE_DURATION', () => {
    it('clamps to 0-30 range', () => {
      let result = sessionReducer(INITIAL_STATE, { type: 'SET_PAUSE_DURATION', duration: -5 })
      expect(result.playback.pauseDuration).toBe(0)
      result = sessionReducer(INITIAL_STATE, { type: 'SET_PAUSE_DURATION', duration: 0 })
      expect(result.playback.pauseDuration).toBe(0)
      result = sessionReducer(INITIAL_STATE, { type: 'SET_PAUSE_DURATION', duration: 50 })
      expect(result.playback.pauseDuration).toBe(30)
      result = sessionReducer(INITIAL_STATE, { type: 'SET_PAUSE_DURATION', duration: 10 })
      expect(result.playback.pauseDuration).toBe(10)
    })
  })

  describe('Creation Mode', () => {
    it('ENTER_CREATION_MODE sets active with null startTime', () => {
      const result = sessionReducer(INITIAL_STATE, { type: 'ENTER_CREATION_MODE' })
      expect(result.creationMode).toEqual({ active: true, startTime: null })
    })

    it('SET_CREATION_START sets startTime', () => {
      const state = { ...INITIAL_STATE, creationMode: { active: true as const, startTime: null } }
      const result = sessionReducer(state, { type: 'SET_CREATION_START', time: 30 })
      expect(result.creationMode).toEqual({ active: true, startTime: 30 })
    })

    it('CANCEL_CREATION_MODE resets to inactive', () => {
      const state = { ...INITIAL_STATE, creationMode: { active: true as const, startTime: 30 } }
      const result = sessionReducer(state, { type: 'CANCEL_CREATION_MODE' })
      expect(result.creationMode).toEqual({ active: false })
    })
  })

  describe('IMPORT_SESSION', () => {
    it('restores all fields', () => {
      const data: ExportedSession = {
        version: 1,
        appName: 'LoopFlow',
        exportedAt: '2026-02-07T00:00:00.000Z',
        video: {
          type: 'youtube',
          url: 'https://youtube.com/watch?v=xyz',
          videoId: 'xyz',
          title: 'Imported Video',
        },
        sections: [
          { id: 's1', name: 'Intro', startTime: 10, endTime: 40, color: '#FF6B6B' },
          { id: 's2', name: 'Chorus', startTime: 50, endTime: 80, color: '#4ECDC4' },
        ],
        settings: {
          speed: 0.75,
          isMirrored: true,
          isAutoLoopEnabled: true,
          pauseDuration: 5,
        },
      }
      const result = sessionReducer(INITIAL_STATE, { type: 'IMPORT_SESSION', data })
      expect(result.video).toEqual({ type: 'youtube', url: data.video.url, videoId: data.video.videoId })
      expect(result.videoTitle).toBe('Imported Video')
      expect(result.sections).toHaveLength(2)
      expect(result.playback.speed).toBe(0.75)
      expect(result.playback.isMirrored).toBe(true)
      expect(result.playback.isAutoLoopEnabled).toBe(true)
      expect(result.playback.pauseDuration).toBe(5)
      expect(result.activeSectionId).toBe('s1')
    })
  })
})
