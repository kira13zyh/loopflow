interface TopToolbarProps {
  videoTitle: string
  isYouTube: boolean
  onLoadNewVideo: () => void
  onSaveSession: () => void
}

export function TopToolbar({ videoTitle, isYouTube, onLoadNewVideo, onSaveSession }: TopToolbarProps) {
  return (
    <div className="h-12 bg-gray-900 flex items-center px-4 shrink-0 border-b border-gray-800">
      <span className="font-bold text-[#4ECDC4] mr-4 shrink-0">LoopFlow</span>

      <span className="text-gray-300 truncate flex-1 text-sm">{videoTitle}</span>

      <div className="flex items-center gap-2 shrink-0 ml-4">
        <button
          disabled={!isYouTube}
          onClick={onSaveSession}
          className={`text-sm px-3 py-1.5 rounded-md transition-colors ${
            isYouTube
              ? 'text-white bg-gray-700 hover:bg-gray-600'
              : 'text-gray-400 bg-gray-800 cursor-not-allowed opacity-50'
          }`}
          title={!isYouTube ? 'Save is only available for YouTube videos' : undefined}
        >
          Save Session
        </button>
        <button
          onClick={onLoadNewVideo}
          className="text-sm text-white bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-md transition-colors"
        >
          Load New Video
        </button>
      </div>
    </div>
  )
}
