import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders LoopFlow title', () => {
    render(<App />)
    expect(screen.getByText('LoopFlow')).toBeInTheDocument()
  })

  it('renders subtitle', () => {
    render(<App />)
    expect(screen.getByText('Dance Practice Video Looper')).toBeInTheDocument()
  })
})
