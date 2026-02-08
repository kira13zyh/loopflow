import './App.css'
import { SessionProvider, useSession } from './context/SessionContext'
import { InitialScreen } from './components/InitialScreen'

function AppContent() {
  const { state, dispatch } = useSession()

  function handleLoadYouTube(url: string, videoId: string) {
    dispatch({
      type: 'LOAD_YOUTUBE_VIDEO',
      url,
      videoId,
      title: videoId,
      duration: 0,
    })
  }

  if (!state.video) {
    return <InitialScreen onLoadYouTube={handleLoadYouTube} />
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center">
      <p>Video loaded: {state.videoTitle}</p>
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
