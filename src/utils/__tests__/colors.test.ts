import { describe, it, expect } from 'vitest'
import { assignColor, SECTION_COLORS } from '../colors'

describe('assignColor', () => {
  it('returns first color when none are used', () => {
    expect(assignColor([])).toBe(SECTION_COLORS[0])
  })

  it('returns fourth color when first three are used', () => {
    const used = SECTION_COLORS.slice(0, 3)
    expect(assignColor(used)).toBe(SECTION_COLORS[3])
  })

  it('returns HSL color when all palette colors are used', () => {
    const allUsed = [...SECTION_COLORS]
    const result = assignColor(allUsed)
    expect(result).toMatch(/^hsl\(/)
  })

  it('returns freed color when not all are in use', () => {
    const used = SECTION_COLORS.filter((_, i) => i !== 5)
    expect(assignColor(used)).toBe(SECTION_COLORS[5])
  })
})
