export function mapYouTubeError(code: number): string {
  switch (code) {
    case 2:
      return 'Invalid video ID'
    case 5:
      return 'Cannot play this video'
    case 100:
      return 'Video not found'
    case 101:
    case 150:
      return "YouTube doesn't allow this, try another video"
    default:
      return 'An error occurred loading the video'
  }
}
