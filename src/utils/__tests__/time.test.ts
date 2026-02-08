import { describe, it, expect } from 'vitest'
import { formatTime, parseTime } from '../time'

describe('formatTime', () => {
  it('formats 0 seconds', () => {
    expect(formatTime(0)).toBe('0:00')
  })

  it('formats single digit seconds', () => {
    expect(formatTime(5)).toBe('0:05')
  })

  it('formats minutes and seconds', () => {
    expect(formatTime(90)).toBe('1:30')
  })

  it('formats hours, minutes, and seconds', () => {
    expect(formatTime(3661)).toBe('1:01:01')
  })

  it('formats 59 seconds', () => {
    expect(formatTime(59)).toBe('0:59')
  })

  it('formats 10 minutes', () => {
    expect(formatTime(600)).toBe('10:00')
  })
})

describe('parseTime', () => {
  it('parses 0:00', () => {
    expect(parseTime('0:00')).toBe(0)
  })

  it('parses minutes and seconds', () => {
    expect(parseTime('1:30')).toBe(90)
  })

  it('parses hours, minutes, and seconds', () => {
    expect(parseTime('1:01:01')).toBe(3661)
  })
})
