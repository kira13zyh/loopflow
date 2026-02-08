import { describe, it, expect } from 'vitest'
import { mapYouTubeError } from '../youtubeErrors'

describe('mapYouTubeError', () => {
  it('maps code 2 to invalid video ID', () => {
    expect(mapYouTubeError(2)).toBe('Invalid video ID')
  })

  it('maps code 5 to cannot play', () => {
    expect(mapYouTubeError(5)).toBe('Cannot play this video')
  })

  it('maps code 100 to not found', () => {
    expect(mapYouTubeError(100)).toBe('Video not found')
  })

  it('maps code 101 to embed restriction', () => {
    expect(mapYouTubeError(101)).toBe("YouTube doesn't allow this, try another video")
  })

  it('maps code 150 to embed restriction', () => {
    expect(mapYouTubeError(150)).toBe("YouTube doesn't allow this, try another video")
  })

  it('maps unknown code to generic error', () => {
    expect(mapYouTubeError(999)).toBe('An error occurred loading the video')
  })
})
