import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { TopToolbar } from '../TopToolbar'

describe('TopToolbar', () => {
  const defaultProps = {
    videoTitle: 'Test Video Title',
    isYouTube: true,
    onLoadNewVideo: vi.fn(),
    onSaveSession: vi.fn(),
  }

  it('renders LoopFlow title', () => {
    render(<TopToolbar {...defaultProps} />)
    expect(screen.getByText('LoopFlow')).toBeInTheDocument()
  })

  it('renders the video title', () => {
    render(<TopToolbar {...defaultProps} />)
    expect(screen.getByText('Test Video Title')).toBeInTheDocument()
  })

  it('calls onLoadNewVideo when Load New Video is clicked', async () => {
    const user = userEvent.setup()
    const onLoadNewVideo = vi.fn()
    render(<TopToolbar {...defaultProps} onLoadNewVideo={onLoadNewVideo} />)

    await user.click(screen.getByRole('button', { name: /load new video/i }))
    expect(onLoadNewVideo).toHaveBeenCalledTimes(1)
  })

  it('Save Session button is enabled for YouTube video', () => {
    render(<TopToolbar {...defaultProps} isYouTube={true} />)
    const btn = screen.getByRole('button', { name: /save session/i })
    expect(btn).not.toBeDisabled()
  })

  it('Save Session button is disabled for local video', () => {
    render(<TopToolbar {...defaultProps} isYouTube={false} />)
    const btn = screen.getByRole('button', { name: /save session/i })
    expect(btn).toBeDisabled()
  })

  it('calls onSaveSession when Save Session is clicked for YouTube', async () => {
    const user = userEvent.setup()
    const onSaveSession = vi.fn()
    render(<TopToolbar {...defaultProps} isYouTube={true} onSaveSession={onSaveSession} />)

    await user.click(screen.getByRole('button', { name: /save session/i }))
    expect(onSaveSession).toHaveBeenCalledTimes(1)
  })
})
