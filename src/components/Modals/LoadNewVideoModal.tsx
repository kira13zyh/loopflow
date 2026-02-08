import { useEffect } from 'react'

interface LoadNewVideoModalProps {
  isOpen: boolean
  canSave: boolean
  onSave: () => void
  onDontSave: () => void
  onCancel: () => void
}

export function LoadNewVideoModal({ isOpen, canSave, onSave, onDontSave, onCancel }: LoadNewVideoModalProps) {
  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onCancel])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onCancel}
    >
      <div
        className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-white mb-2">Save current session?</h2>
        <p className="text-gray-400 text-sm mb-6">
          You'll lose your current sections and settings.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-600 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onDontSave}
            className="px-4 py-2 text-sm text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
          >
            Don't Save
          </button>
          {canSave && (
            <button
              onClick={onSave}
              className="px-4 py-2 text-sm text-gray-900 bg-[#4ECDC4] hover:bg-[#45b7b0] rounded-md font-medium transition-colors"
            >
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
