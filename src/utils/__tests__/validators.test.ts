import { describe, it, expect } from 'vitest'
import { validateLocalFile, validateSectionEndpoint } from '../validators'

describe('validateLocalFile', () => {
  it('accepts valid video file under size limit', () => {
    const file = new File([''], 'video.mp4', { type: 'video/mp4' })
    Object.defineProperty(file, 'size', { value: 100 * 1024 * 1024 })
    expect(validateLocalFile(file)).toEqual({ valid: true })
  })

  it('rejects file exceeding 500MB', () => {
    const file = new File([''], 'video.mp4', { type: 'video/mp4' })
    Object.defineProperty(file, 'size', { value: 600 * 1024 * 1024 })
    expect(validateLocalFile(file)).toEqual({ valid: false, error: 'File too big' })
  })

  it('rejects non-video file type', () => {
    const file = new File([''], 'image.png', { type: 'image/png' })
    Object.defineProperty(file, 'size', { value: 100 * 1024 * 1024 })
    expect(validateLocalFile(file)).toEqual({ valid: false, error: 'Unsupported file type' })
  })
})

describe('validateSectionEndpoint', () => {
  it('returns true when end is after start', () => {
    expect(validateSectionEndpoint(10, 20)).toBe(true)
  })

  it('returns false when end is before start', () => {
    expect(validateSectionEndpoint(20, 10)).toBe(false)
  })

  it('returns false when end equals start', () => {
    expect(validateSectionEndpoint(10, 10)).toBe(false)
  })
})
