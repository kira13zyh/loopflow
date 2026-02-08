import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { InitialScreen } from '../InitialScreen'

describe('InitialScreen', () => {
  const defaultProps = {
    onLoadYouTube: vi.fn(),
  }

  it('renders the title "LoopFlow"', () => {
    render(<InitialScreen {...defaultProps} />)
    expect(screen.getByText('LoopFlow')).toBeInTheDocument()
  })

  it('renders YouTube URL input and Load button', () => {
    render(<InitialScreen {...defaultProps} />)
    expect(screen.getByPlaceholderText('Paste YouTube URL...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^load video$/i })).toBeInTheDocument()
  })

  it('calls onLoadYouTube with URL and video ID when valid URL is submitted', async () => {
    const user = userEvent.setup()
    const onLoadYouTube = vi.fn()
    render(<InitialScreen onLoadYouTube={onLoadYouTube} />)

    const input = screen.getByPlaceholderText('Paste YouTube URL...')
    await user.type(input, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    await user.click(screen.getByRole('button', { name: /^load video$/i }))

    expect(onLoadYouTube).toHaveBeenCalledWith(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'dQw4w9WgXcQ'
    )
  })

  it('shows error message for invalid YouTube URL', async () => {
    const user = userEvent.setup()
    render(<InitialScreen {...defaultProps} />)

    const input = screen.getByPlaceholderText('Paste YouTube URL...')
    await user.type(input, 'not-a-valid-url')
    await user.click(screen.getByRole('button', { name: /^load video$/i }))

    expect(screen.getByText('Please enter a valid YouTube URL')).toBeInTheDocument()
  })

  it('does not call onLoadYouTube for invalid URL', async () => {
    const user = userEvent.setup()
    const onLoadYouTube = vi.fn()
    render(<InitialScreen onLoadYouTube={onLoadYouTube} />)

    const input = screen.getByPlaceholderText('Paste YouTube URL...')
    await user.type(input, 'invalid')
    await user.click(screen.getByRole('button', { name: /^load video$/i }))

    expect(onLoadYouTube).not.toHaveBeenCalled()
  })

  it('shows Upload Video File button (disabled)', () => {
    render(<InitialScreen {...defaultProps} />)
    const btn = screen.getByRole('button', { name: /upload video file/i })
    expect(btn).toBeInTheDocument()
    expect(btn).toBeDisabled()
  })

  it('shows Import Saved Session button (disabled)', () => {
    render(<InitialScreen {...defaultProps} />)
    const btn = screen.getByRole('button', { name: /import saved session/i })
    expect(btn).toBeInTheDocument()
    expect(btn).toBeDisabled()
  })
})
