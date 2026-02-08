import { describe, it, expect } from 'vitest'
import { extractYouTubeVideoId } from '../youtube'

describe('extractYouTubeVideoId', () => {
  it('extracts ID from standard watch URL', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from short URL', () => {
    expect(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from URL with extra params', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from embed URL', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from mobile URL', () => {
    expect(extractYouTubeVideoId('https://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('handles IDs with hyphens and underscores', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=abc-_12DEF3')).toBe('abc-_12DEF3')
  })

  it('returns null for empty string', () => {
    expect(extractYouTubeVideoId('')).toBeNull()
  })

  it('returns null for non-YouTube URL', () => {
    expect(extractYouTubeVideoId('https://vimeo.com/12345')).toBeNull()
  })

  it('returns null for random text', () => {
    expect(extractYouTubeVideoId('not a url')).toBeNull()
  })
})
