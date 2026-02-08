import { useSession } from '../context/SessionContext'

export function FullscreenOverlay() {
  const { state } = useSession()

  if (!state.isFullscreen) return null

  const activeSection = state.sections.find(s => s.id === state.activeSectionId)

  return (
    <div className="fixed top-4 right-4 bg-black/60 text-white text-sm px-3 py-1 rounded z-20">
      {activeSection ? activeSection.name : 'No section selected'}
    </div>
  )
}
