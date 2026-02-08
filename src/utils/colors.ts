export const SECTION_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F0B27A', '#82E0AA',
  '#F1948A', '#AED6F1', '#D5A6BD', '#A3E4D7',
]

export function assignColor(usedColors: string[]): string {
  const available = SECTION_COLORS.filter(c => !usedColors.includes(c))
  if (available.length > 0) return available[0]
  return `hsl(${Math.random() * 360}, 70%, 60%)`
}
