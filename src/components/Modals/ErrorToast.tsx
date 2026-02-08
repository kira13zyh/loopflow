import { useEffect } from 'react'

interface ErrorToastProps {
  message: string | null
  onDismiss: () => void
}

export function ErrorToast({ message, onDismiss }: ErrorToastProps) {
  useEffect(() => {
    if (message === null) return
    const timer = setTimeout(onDismiss, 4000)
    return () => clearTimeout(timer)
  }, [message, onDismiss])

  if (message === null) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg transition-opacity duration-300">
      {message}
    </div>
  )
}
