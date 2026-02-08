import { MAX_FILE_SIZE } from '../types'

export function validateLocalFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File too big' }
  }
  if (!file.type.startsWith('video/')) {
    return { valid: false, error: 'Unsupported file type' }
  }
  return { valid: true }
}

export function validateSectionEndpoint(startTime: number, endTime: number): boolean {
  return endTime > startTime
}
