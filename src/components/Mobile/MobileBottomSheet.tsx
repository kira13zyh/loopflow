import { useEffect, useRef, useState, type ReactNode } from 'react'

interface MobileBottomSheetProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
}

export function MobileBottomSheet({ isOpen, onClose, children }: MobileBottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const dragStartYRef = useRef(0)
  const [translateY, setTranslateY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  // Close on backdrop click
  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) onClose()
  }

  // Drag handle
  function handleTouchStart(e: React.TouchEvent) {
    dragStartYRef.current = e.touches[0].clientY
    setIsDragging(true)
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (!isDragging) return
    const diff = e.touches[0].clientY - dragStartYRef.current
    if (diff > 0) setTranslateY(diff)
  }

  function handleTouchEnd() {
    setIsDragging(false)
    if (translateY > 100) {
      onClose()
    }
    setTranslateY(0)
  }

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50"
      onClick={handleBackdropClick}
    >
      <div
        ref={sheetRef}
        className="absolute bottom-0 left-0 right-0 bg-[#1a1a2e] rounded-t-2xl max-h-[60vh] flex flex-col safe-area-bottom"
        style={{
          transform: `translateY(${translateY}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s ease',
        }}
      >
        {/* Drag handle */}
        <div
          className="flex justify-center py-3 cursor-grab active:cursor-grabbing shrink-0"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-10 h-1 bg-gray-600 rounded-full" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  )
}
