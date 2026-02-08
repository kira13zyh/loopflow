import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders InitialScreen with LoopFlow title when no video loaded', () => {
    render(<App />)
    expect(screen.getByText('LoopFlow')).toBeInTheDocument()
    expect(screen.getByText('Dance Practice Video Looper')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Paste YouTube URL...')).toBeInTheDocument()
  })
})
