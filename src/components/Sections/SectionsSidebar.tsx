import { useSession } from '../../context/SessionContext'
import { usePlayer } from '../../context/PlayerContext'
import { SectionItem } from './SectionItem'

interface SectionsSidebarProps {
  width?: number
  mobile?: boolean
}

export function SectionsSidebar({ width = 300, mobile }: SectionsSidebarProps) {
  const { state, dispatch } = useSession()
  const player = usePlayer()

  function handleSelect(id: string) {
    dispatch({ type: 'SET_ACTIVE_SECTION', id })
    const section = state.sections.find(s => s.id === id)
    if (section && player) {
      player.seekTo(section.startTime)
      player.play()
    }
  }

  function handleDelete(id: string) {
    dispatch({ type: 'DELETE_SECTION', id })
  }

  function handleRename(id: string, name: string) {
    dispatch({ type: 'UPDATE_SECTION', id, changes: { name } })
  }

  function handleAddSection() {
    if (state.creationMode.active) {
      dispatch({ type: 'CANCEL_CREATION_MODE' })
    } else {
      dispatch({ type: 'ENTER_CREATION_MODE' })
    }
  }

  return (
    <div
      className={`bg-[#1a1a2e] flex flex-col ${mobile ? 'w-full' : 'shrink-0 h-full'}`}
      style={mobile ? undefined : { width: `${width}px` }}
    >
      <div className="p-3">
        <button
          onClick={handleAddSection}
          className={`w-full py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            state.creationMode.active
              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              : 'bg-[#4ECDC4] text-gray-900 hover:bg-[#45b7b0]'
          }`}
        >
          {state.creationMode.active ? 'Cancel' : 'Add New Section'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {state.sections.length === 0 ? (
          <p className="text-gray-500 text-sm text-center mt-4 px-2">
            No sections yet. Create one to start practicing!
          </p>
        ) : (
          state.sections.map(section => (
            <SectionItem
              key={section.id}
              section={section}
              isActive={section.id === state.activeSectionId}
              onSelect={handleSelect}
              onDelete={handleDelete}
              onRename={handleRename}
              mobile={mobile}
            />
          ))
        )}
      </div>
    </div>
  )
}
