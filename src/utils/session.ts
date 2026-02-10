import type { SessionState, ExportedSession, PlaybackSpeed } from '../types'
import { VALID_SPEEDS } from '../types'

export function buildExportData(state: SessionState): ExportedSession | null {
  if (!state.video || state.video.type !== 'youtube') return null

  return {
    version: 1,
    appName: 'LoopFlow',
    exportedAt: new Date().toISOString(),
    video: {
      type: 'youtube',
      url: state.video.url,
      videoId: state.video.videoId,
      title: state.videoTitle,
    },
    sections: state.sections.map(s => ({
      id: s.id,
      name: s.name,
      startTime: s.startTime,
      endTime: s.endTime,
      color: s.color,
    })),
    settings: {
      speed: state.playback.speed,
      isMirrored: state.playback.isMirrored,
      isAutoLoopEnabled: state.playback.isAutoLoopEnabled,
      pauseDuration: state.playback.pauseDuration,
    },
  }
}

export function getExportFilename(videoTitle: string): string {
  const sanitized = videoTitle
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 50)

  const date = new Date().toISOString().split('T')[0]
  const titlePart = sanitized || 'untitled'
  return `dance-practice-${titlePart}-${date}.json`
}

export function downloadJson(data: ExportedSession, filename: string): void {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function validateImport(data: unknown): { valid: boolean; session?: ExportedSession; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid session file' }
  }

  const obj = data as Record<string, unknown>

  if (obj.version !== 1) {
    return { valid: false, error: 'Invalid session file' }
  }

  if (obj.appName !== 'LoopFlow') {
    return { valid: false, error: 'Invalid session file' }
  }

  if (!obj.video || typeof obj.video !== 'object') {
    return { valid: false, error: 'Invalid session file' }
  }

  const video = obj.video as Record<string, unknown>
  if (video.type !== 'youtube') {
    return { valid: false, error: 'Invalid session file' }
  }

  const settings = (obj.settings || {}) as Record<string, unknown>
  const rawSpeed = Number(settings.speed) || 1
  const speed = VALID_SPEEDS.includes(rawSpeed as PlaybackSpeed) ? rawSpeed : 1
  const pauseDuration = Math.max(0, Math.min(30, Math.round(Number(settings.pauseDuration) ?? 3)))

  const rawSections = Array.isArray(obj.sections) ? obj.sections : []
  const sections = rawSections.filter((s: unknown) => {
    if (!s || typeof s !== 'object') return false
    const sec = s as Record<string, unknown>
    if (typeof sec.startTime !== 'number' || typeof sec.endTime !== 'number') return false
    if (sec.startTime < 0 || sec.endTime < 0) return false
    if (sec.endTime <= sec.startTime) return false
    if (!sec.id || !sec.name || !sec.color) return false
    return true
  })

  const session: ExportedSession = {
    version: 1,
    appName: 'LoopFlow',
    exportedAt: String(obj.exportedAt || new Date().toISOString()),
    video: {
      type: 'youtube',
      url: String(video.url || ''),
      videoId: String(video.videoId || ''),
      title: String(video.title || ''),
    },
    sections: sections as ExportedSession['sections'],
    settings: {
      speed,
      isMirrored: Boolean(settings.isMirrored ?? false),
      isAutoLoopEnabled: Boolean(settings.isAutoLoopEnabled ?? false),
      pauseDuration,
    },
  }

  return { valid: true, session }
}
