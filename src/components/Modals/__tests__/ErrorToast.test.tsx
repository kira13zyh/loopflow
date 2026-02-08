import { render, screen, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ErrorToast } from '../ErrorToast'

describe('ErrorToast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing when message is null', () => {
    const { container } = render(<ErrorToast message={null} onDismiss={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders message text when message is provided', () => {
    render(<ErrorToast message="Something went wrong" onDismiss={vi.fn()} />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('calls onDismiss after 4 seconds', () => {
    const onDismiss = vi.fn()
    render(<ErrorToast message="Error" onDismiss={onDismiss} />)
    expect(onDismiss).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('resets timer when message changes', () => {
    const onDismiss = vi.fn()
    const { rerender } = render(<ErrorToast message="Error 1" onDismiss={onDismiss} />)
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    rerender(<ErrorToast message="Error 2" onDismiss={onDismiss} />)
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(onDismiss).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
