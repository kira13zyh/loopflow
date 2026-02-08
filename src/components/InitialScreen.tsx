import { useState, type FormEvent } from 'react'
import { extractYouTubeVideoId } from '../utils/youtube'
import { ErrorToast } from './Modals/ErrorToast'

interface InitialScreenProps {
  onLoadYouTube: (url: string, videoId: string) => void
}

export function InitialScreen({ onLoadYouTube }: InitialScreenProps) {
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleYouTubeSubmit(e: FormEvent) {
    e.preventDefault()
    const videoId = extractYouTubeVideoId(youtubeUrl)
    if (videoId) {
      onLoadYouTube(youtubeUrl, videoId)
    } else {
      setError('Please enter a valid YouTube URL')
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white">
      <div className="w-full max-w-md px-6">
        <h1 className="text-5xl font-bold mb-2 text-center">LoopFlow</h1>
        <p className="text-gray-400 text-lg mb-10 text-center">Dance Practice Video Looper</p>

        {/* YouTube URL */}
        <form onSubmit={handleYouTubeSubmit} className="mb-6">
          <label className="block text-sm text-gray-400 mb-2">YouTube Video</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={youtubeUrl}
              onChange={e => setYoutubeUrl(e.target.value)}
              placeholder="Paste YouTube URL..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#4ECDC4]"
            />
            <button
              type="submit"
              className="bg-[#4ECDC4] hover:bg-[#45b7b0] text-gray-900 font-medium px-4 py-2 rounded-md transition-colors"
            >
              Load Video
            </button>
          </div>
        </form>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-gray-700" />
          <span className="text-gray-500 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-700" />
        </div>

        {/* Local File Upload */}
        <button
          disabled
          className="w-full bg-gray-800 border border-gray-700 text-gray-400 rounded-md px-4 py-3 mb-4 cursor-not-allowed opacity-50"
        >
          Upload Video File
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 h-px bg-gray-700" />
          <span className="text-gray-500 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-700" />
        </div>

        {/* Import Session */}
        <button
          disabled
          className="w-full bg-gray-800 border border-gray-700 text-gray-400 rounded-md px-4 py-3 cursor-not-allowed opacity-50"
        >
          Import Saved Session
        </button>
      </div>

      <ErrorToast message={error} onDismiss={() => setError(null)} />
    </div>
  )
}
