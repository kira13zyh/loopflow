import { useRef, useState, type FormEvent, type ChangeEvent } from 'react'
import { extractYouTubeVideoId } from '../utils/youtube'
import { validateLocalFile } from '../utils/validators'
import { validateImport } from '../utils/session'
import { ErrorToast } from './Modals/ErrorToast'
import type { ExportedSession } from '../types'

interface InitialScreenProps {
  onLoadYouTube: (url: string, videoId: string) => void
  onLoadLocal?: (file: File, objectUrl: string) => void
  onImportSession?: (session: ExportedSession) => void
}

export function InitialScreen({ onLoadYouTube, onLoadLocal, onImportSession }: InitialScreenProps) {
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const importInputRef = useRef<HTMLInputElement>(null)

  function handleYouTubeSubmit(e: FormEvent) {
    e.preventDefault()
    const videoId = extractYouTubeVideoId(youtubeUrl)
    if (videoId) {
      onLoadYouTube(youtubeUrl, videoId)
    } else {
      setError('Please enter a valid YouTube URL')
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    const result = validateLocalFile(file)
    if (!result.valid) {
      setError(result.error!)
      return
    }

    const objectUrl = URL.createObjectURL(file)
    onLoadLocal?.(file, objectUrl)
  }

  function handleImportChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string)
        const result = validateImport(data)
        if (result.valid && result.session) {
          onImportSession?.(result.session)
        } else {
          setError(result.error || 'Invalid session file')
        }
      } catch {
        setError('Invalid session file')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="min-h-dvh bg-[#0f0f0f] flex flex-col items-center justify-center text-white safe-area-top safe-area-bottom">
      <div className="w-full max-w-md px-4 sm:px-6">
        <h1 className="text-4xl sm:text-5xl font-bold mb-2 text-center">LoopFlow</h1>
        <p className="text-gray-400 text-base sm:text-lg mb-8 sm:mb-10 text-center">Dance Practice Video Looper</p>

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
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleFileChange}
          data-testid="file-input"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 rounded-md px-4 py-3 mb-4 transition-colors"
        >
          Upload Video File
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 h-px bg-gray-700" />
          <span className="text-gray-500 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-700" />
        </div>

        {/* Import Session */}
        <input
          ref={importInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImportChange}
          data-testid="import-input"
        />
        <button
          onClick={() => importInputRef.current?.click()}
          className="w-full bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 rounded-md px-4 py-3 transition-colors"
        >
          Import Saved Session
        </button>
      </div>

      <ErrorToast message={error} onDismiss={() => setError(null)} />
    </div>
  )
}
