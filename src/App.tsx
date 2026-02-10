import { useState, useRef, useCallback, useEffect } from 'react'
import './App.css'
import { SessionProvider, useSession } from './context/SessionContext'
import { PlayerProvider } from './context/PlayerContext'
import { InitialScreen } from './components/InitialScreen'
import { VideoPlayer } from './components/VideoPlayer/VideoPlayer'
import { TopToolbar } from './components/TopToolbar'
import { SectionsSidebar } from './components/Sections/SectionsSidebar'
import { ErrorToast } from './components/Modals/ErrorToast'
import { LoadNewVideoModal } from './components/Modals/LoadNewVideoModal'
import { WebcamFeed } from './components/Webcam/WebcamFeed'
import { MobileBottomSheet } from './components/Mobile/MobileBottomSheet'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useAutoHide } from './hooks/useAutoHide'
import { useWebcam } from './hooks/useWebcam'
import { useBreakpoint } from './hooks/useBreakpoint'
import { useRecorder } from './hooks/useRecorder'
import { buildExportData, getExportFilename, downloadJson } from './utils/session'
import type { ExportedSession, PlayerAdapter } from './types'

function AppContent() {
  const { state, dispatch } = useSession()
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [playerAdapter, setPlayerAdapter] = useState<PlayerAdapter | null>(null)
  const [sidebarWidth, setSidebarWidth] = useState(300)
  const isResizingRef = useRef(false)
  const appRef = useRef<HTMLDivElement>(null)
  const breakpoint = useBreakpoint()
  const isMobile = breakpoint === 'mobile'
  const { videoRef: webcamVideoRef, streamRef: webcamStreamRef, retryPermission } = useWebcam()
  const localVideoElRef = useRef<HTMLVideoElement | null>(null)
  const videoAreaRef = useRef<HTMLDivElement | null>(null)
  const { startRecording, stopRecording, canRecord, recordingMode } = useRecorder({
    videoElementRef: localVideoElRef,
    webcamStreamRef,
    webcamVideoRef,
    videoAreaRef,
    isYouTube: state.video?.type === 'youtube' || false,
  })

  const [showSectionsSheet, setShowSectionsSheet] = useState(false)

  const { visible: controlsVisible, onMouseMove } = useAutoHide({
    containerRef: appRef,
    enabled: !!state.video && !isMobile,
  })

  useKeyboardShortcuts({ state, dispatch, player: playerAdapter })

  // Sidebar resize logic
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isResizingRef.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [])

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!isResizingRef.current) return
      const containerWidth = appRef.current?.getBoundingClientRect().width ?? window.innerWidth
      const newWidth = containerWidth - e.clientX
      setSidebarWidth(Math.max(200, Math.min(600, newWidth)))
    }

    function handleMouseUp() {
      if (!isResizingRef.current) return
      isResizingRef.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  const handleAdapterChange = useCallback((adapter: PlayerAdapter | null) => {
    setPlayerAdapter(adapter)
  }, [])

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

  function handleImportSession(session: ExportedSession) {
    dispatch({ type: 'IMPORT_SESSION', data: session })
  }

  function handleVideoError(message: string) {
    setError(message)
    dispatch({ type: 'UNLOAD_VIDEO' })
  }

  function handleLoadNewVideo() {
    if (state.sections.length > 0) {
      setShowModal(true)
    } else {
      dispatch({ type: 'UNLOAD_VIDEO' })
    }
  }

  function handleSaveSession() {
    const data = buildExportData(state)
    if (data) {
      const filename = getExportFilename(state.videoTitle)
      downloadJson(data, filename)
    }
  }

  function handleModalSave() {
    handleSaveSession()
    setShowModal(false)
    dispatch({ type: 'UNLOAD_VIDEO' })
  }

  function handleModalDontSave() {
    setShowModal(false)
    dispatch({ type: 'UNLOAD_VIDEO' })
  }

  if (!state.video) {
    return (
      <>
        <InitialScreen
          onLoadYouTube={handleLoadYouTube}
          onLoadLocal={handleLoadLocal}
          onImportSession={handleImportSession}
        />
        <ErrorToast message={error} onDismiss={() => setError(null)} />
      </>
    )
  }

  return (
    <PlayerProvider adapter={playerAdapter}>
      <div
        ref={appRef}
        className={`h-dvh bg-[#0f0f0f] text-white flex flex-col ${
          !controlsVisible && !isMobile ? 'cursor-none' : ''
        }`}
        onMouseMove={isMobile ? undefined : onMouseMove}
      >
        <TopToolbar
          videoTitle={state.videoTitle}
          isYouTube={state.video.type === 'youtube'}
          onLoadNewVideo={handleLoadNewVideo}
          onSaveSession={handleSaveSession}
          isMobile={isMobile}
        />

        <div className="flex-1 flex min-h-0">
          <div className="flex-1 flex flex-col min-h-0 min-w-0">
            <div className={`flex-1 flex min-h-0 ${isMobile ? 'flex-col' : 'flex-row'}`}>
              <VideoPlayer
                onError={handleVideoError}
                onAdapterChange={handleAdapterChange}
                onLocalVideoElement={(el) => { localVideoElRef.current = el }}
                onVideoAreaElement={(el) => { videoAreaRef.current = el }}
                canRecord={canRecord}
                recordingMode={recordingMode}
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
                isMobile={isMobile}
              />
              {state.webcam.isEnabled && (
                <WebcamFeed videoRef={webcamVideoRef} streamRef={webcamStreamRef} retryPermission={retryPermission} />
              )}
            </div>
          </div>
          {/* Resize handle */}
          {!isMobile && (
            <div
              className="w-1 bg-gray-700 hover:bg-[#4ECDC4] cursor-col-resize shrink-0 transition-colors"
              onMouseDown={handleResizeStart}
            />
          )}
          {!isMobile && <SectionsSidebar width={sidebarWidth} />}
        </div>

        {/* Mobile: Sections button + bottom sheet */}
        {isMobile && (
          <>
            <button
              onClick={() => setShowSectionsSheet(true)}
              className="shrink-0 bg-gray-900 border-t border-gray-800 text-gray-300 py-2.5 text-sm font-medium safe-area-bottom"
            >
              Sections ({state.sections.length})
            </button>
            <MobileBottomSheet isOpen={showSectionsSheet} onClose={() => setShowSectionsSheet(false)}>
              <SectionsSidebar mobile />
            </MobileBottomSheet>
          </>
        )}

        <LoadNewVideoModal
          isOpen={showModal}
          canSave={state.video?.type === 'youtube'}
          onSave={handleModalSave}
          onDontSave={handleModalDontSave}
          onCancel={() => setShowModal(false)}
        />

        <ErrorToast message={error} onDismiss={() => setError(null)} />
      </div>
    </PlayerProvider>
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
