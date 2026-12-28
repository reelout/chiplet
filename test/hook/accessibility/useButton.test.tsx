import { useButton } from '#hook/accessibility/useButton'
import { renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

test('defaults the native type to button', () => {
  const { result } = renderHook(() =>
    useButton<React.ButtonHTMLAttributes<HTMLButtonElement>>({ type: undefined })
  )

  expect(result.current.props.type).toBe('button')
})

test('preserves an explicit type', () => {
  const { result } = renderHook(() => useButton({ type: 'submit' }))

  expect(result.current.props.type).toBe('submit')
})

test('maps disabled to aria-disabled, tabIndex and a blocking click handler', () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()

  const { result } = renderHook(() =>
    useButton<React.ButtonHTMLAttributes<HTMLButtonElement>>({
      disabled: true,
      onClick,
      onClickCapture,
    })
  )

  expect(result.current.disabled).toBe(true)
  expect(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.props['aria-disabled']).toBe(true)
  expect(result.current.props.tabIndex).toBe(-1)
  expect(result.current.props.onClick).toEqual(expect.any(Function))
  expect(result.current.props.onClick).not.toBe(onClick)
  expect(result.current.props.onClickCapture).toBeUndefined()
})

test('keeps click handlers while enabled', () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()

  const { result } = renderHook(() =>
    useButton<React.ButtonHTMLAttributes<HTMLButtonElement>>({ onClick, onClickCapture })
  )

  expect(result.current.disabled).toBe(false)
  expect(result.current.props.onClick).toBe(onClick)
  expect(result.current.props.onClickCapture).toBe(onClickCapture)
  expect(result.current.props['aria-disabled']).toBeUndefined()
  expect(result.current.props.tabIndex).toBeUndefined()
})

test('keeps an explicit tabIndex while enabled and forces -1 while disabled', () => {
  let disabled: boolean | undefined = undefined

  const { result, rerender } = renderHook(() =>
    useButton<React.ButtonHTMLAttributes<HTMLButtonElement>>({ disabled, tabIndex: 2 })
  )

  expect(result.current.props.tabIndex).toBe(2)

  disabled = true
  rerender()

  expect(result.current.props.tabIndex).toBe(-1)
})

test('prevents the default action from the disabled click handler', () => {
  const { result } = renderHook(() =>
    useButton<React.ButtonHTMLAttributes<HTMLButtonElement>>({ disabled: true })
  )

  const preventDefault = vi.fn()
  const event = { preventDefault } as unknown as React.MouseEvent<HTMLButtonElement>

  result.current.props.onClick?.(event)

  expect(preventDefault).toHaveBeenCalledTimes(1)
})
