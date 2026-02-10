interface TopToolbarProps {
  videoTitle: string
  isYouTube: boolean
  onLoadNewVideo: () => void
  onSaveSession: () => void
  isMobile?: boolean
}

export function TopToolbar({ videoTitle, isYouTube, onLoadNewVideo, onSaveSession, isMobile }: TopToolbarProps) {
  return (
    <div className={`bg-gray-900 flex items-center shrink-0 border-b border-gray-800 ${isMobile ? 'h-10 px-2' : 'h-12 px-4'}`}>
      <span className={`font-bold text-[#4ECDC4] shrink-0 ${isMobile ? 'mr-2 text-sm' : 'mr-4'}`}>LoopFlow</span>

      <span className={`text-gray-300 truncate flex-1 ${isMobile ? 'text-xs' : 'text-sm'}`}>{videoTitle}</span>

      <div className={`flex items-center shrink-0 ml-2 ${isMobile ? 'gap-1' : 'gap-2 ml-4'}`}>
        {!isMobile && (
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
        )}
        {isMobile && isYouTube && (
          <button
            onClick={onSaveSession}
            className="text-xs px-2 py-1 rounded-md text-white bg-gray-700 hover:bg-gray-600 transition-colors"
            title="Save Session"
          >
            Save
          </button>
        )}
        <button
          onClick={onLoadNewVideo}
          className={`text-white bg-gray-700 hover:bg-gray-600 rounded-md transition-colors ${isMobile ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1.5'}`}
        >
          {isMobile ? 'New' : 'Load New Video'}
        </button>
      </div>
    </div>
  )
}
