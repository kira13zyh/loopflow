interface CountdownOverlayProps {
  number: number | null
  visible: boolean
}

export function CountdownOverlay({ number, visible }: CountdownOverlayProps) {
  if (!visible || number === null) return null

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none z-10 transition-opacity duration-500">
      <span className="text-8xl font-bold text-white drop-shadow-lg animate-pulse">
        {number}
      </span>
    </div>
  )
}
