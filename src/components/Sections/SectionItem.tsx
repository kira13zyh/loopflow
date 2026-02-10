import { useState, useRef, useEffect } from 'react'
import { formatTime } from '../../utils/time'
import type { Section } from '../../types'

interface SectionItemProps {
  section: Section
  isActive: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
  mobile?: boolean
}

export function SectionItem({ section, isActive, onSelect, onDelete, onRename, mobile }: SectionItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(section.name)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  function commitEdit() {
    setIsEditing(false)
    const trimmed = editName.trim()
    if (trimmed === '') {
      const defaultName = `${formatTime(section.startTime)} - ${formatTime(section.endTime)}`
      onRename(section.id, defaultName)
    } else {
      onRename(section.id, trimmed)
    }
  }

  function cancelEdit() {
    setIsEditing(false)
    setEditName(section.name)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      commitEdit()
    } else if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors group ${
        isActive
          ? 'border-l-2'
          : 'hover:bg-white/5 border-l-2 border-transparent'
      }`}
      style={isActive ? { backgroundColor: `${section.color}20`, borderLeftColor: section.color } : undefined}
      onClick={() => onSelect(section.id)}
      data-testid={`section-item-${section.id}`}
    >
      {/* Color indicator */}
      <div
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: section.color }}
      />

      {/* Name */}
      {isEditing ? (
        <input
          ref={inputRef}
          value={editName}
          onChange={e => setEditName(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          onClick={e => e.stopPropagation()}
          className="flex-1 bg-gray-800 border border-gray-600 rounded px-1 py-0.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#4ECDC4] min-w-0"
        />
      ) : (
        <span
          className="flex-1 text-sm text-gray-200 truncate"
          onDoubleClick={e => {
            e.stopPropagation()
            setEditName(section.name)
            setIsEditing(true)
          }}
        >
          {section.name}
        </span>
      )}

      {/* Edit button */}
      {!isEditing && (
        <button
          onClick={e => {
            e.stopPropagation()
            setEditName(section.name)
            setIsEditing(true)
          }}
          className={`text-gray-600 hover:text-[#4ECDC4] transition-opacity text-xs shrink-0 ${mobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
          aria-label={`Rename ${section.name}`}
        >
          ✎
        </button>
      )}

      {/* Delete button */}
      <button
        onClick={e => {
          e.stopPropagation()
          onDelete(section.id)
        }}
        className={`text-gray-600 hover:text-red-400 transition-opacity text-xs shrink-0 ${mobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        aria-label={`Delete ${section.name}`}
      >
        ✕
      </button>
    </div>
  )
}
