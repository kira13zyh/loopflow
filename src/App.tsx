import { useState } from 'react'
import './App.css'
import { SessionProvider, useSession } from './context/SessionContext'
import { InitialScreen } from './components/InitialScreen'
import { VideoPlayer } from './components/VideoPlayer/VideoPlayer'
import { ErrorToast } from './components/Modals/ErrorToast'

function AppContent() {
  const { state, dispatch } = useSession()
  const [error, setError] = useState<string | null>(null)

  function handleLoadYouTube(url: string, videoId: string) {
    dispatch({
      type: 'LOAD_YOUTUBE_VIDEO',
      url,
      videoId,
      title: videoId,
      duration: 0,
    })
  }

  function handleLoadLocal(file: File, objectUrl: string) {
    dispatch({
      type: 'LOAD_LOCAL_VIDEO',
      file,
      objectUrl,
      title: file.name,
      duration: 0,
    })
  }

  function handleVideoError(message: string) {
    setError(message)
    dispatch({ type: 'UNLOAD_VIDEO' })
  }

  if (!state.video) {
    return (
      <InitialScreen
        onLoadYouTube={handleLoadYouTube}
        onLoadLocal={handleLoadLocal}
      />
    )
  }

  return (
    <div className="h-screen bg-[#0f0f0f] text-white flex flex-col">
      {/* Top bar — placeholder until TopToolbar in Prompt 7 */}
      <div className="h-12 bg-gray-900 flex items-center px-4 shrink-0">
        <span className="font-bold text-[#4ECDC4] mr-4">LoopFlow</span>
        <span className="text-gray-300 truncate">{state.videoTitle}</span>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex min-h-0">
        <VideoPlayer onError={handleVideoError} />

        {/* Sidebar placeholder */}
        <div className="w-[300px] bg-[#1a1a2e] border-l border-gray-700 p-4 shrink-0">
          <p className="text-gray-500 text-sm">Sections sidebar coming soon</p>
        </div>
      </div>

      <ErrorToast message={error} onDismiss={() => setError(null)} />
    </div>
  )
}

function App() {
  return (
    <SessionProvider>
      <AppContent />
    </SessionProvider>
  )
}

export default App
