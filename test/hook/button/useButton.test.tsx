import { useButton } from '#hook/button/useButton'
import { renderHook } from '@testing-library/react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('defaults the native type to button', () => {
  const { result } = renderHook(() => useButton({}))

  expect(result.current.props.type).toBe('button')
})

test('preserves an explicit type', () => {
  const { result } = renderHook(() => useButton({ type: 'submit' }))

  expect(result.current.props.type).toBe('submit')
})

test('maps disabled to the native attribute', () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()

  const { result } = renderHook(() =>
    useButton<React.ComponentProps<'button'>>({
      disabled: true,
      onClick,
      onClickCapture,
    })
  )

  expect(result.current.disabled).toBe(true)
  expect(result.current.props.disabled).toBe(true)
  expect(result.current.props.onClick).toBe(onClick)
  expect(result.current.props.onClickCapture).toBe(onClickCapture)
  expect(result.current.props).not.toHaveProperty('aria-disabled')
  expect(result.current.props).not.toHaveProperty('tabIndex')
})

test('keeps click handlers while enabled', () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()

  const { result } = renderHook(() =>
    useButton<React.ComponentProps<'button'>>({ onClick, onClickCapture })
  )

  expect(result.current.disabled).toBe(false)
  expect(result.current.props.disabled).toBeUndefined()
  expect(result.current.props.onClick).toBe(onClick)
  expect(result.current.props.onClickCapture).toBe(onClickCapture)
})

test('toggles the disabled prop and keeps the click handler', () => {
  const onClick = vi.fn()
  let disabled = true

  const { result, rerender } = renderHook(() => useButton({ disabled, onClick }))

  expect(result.current.props.disabled).toBe(true)
  expect(result.current.props.onClick).toBe(onClick)

  disabled = false
  rerender()

  expect(result.current.props.disabled).toBe(false)
  expect(result.current.props.onClick).toBe(onClick)
})

test('passes tabIndex through in both states', () => {
  let disabled = true

  const { result, rerender } = renderHook(() => useButton({ disabled, tabIndex: 2 }))

  expect(result.current.props.tabIndex).toBe(2)

  disabled = false
  rerender()

  expect(result.current.props.tabIndex).toBe(2)
})

test('exposes the normalized props for a narrow input', () => {
  const onClick = vi.fn()
  const props: { onClick: () => void; disabled: boolean } = { onClick, disabled: true }
  const { result } = renderHook(() => useButton(props))

  expectTypeOf(result.current.props.type).toEqualTypeOf<'button' | 'submit' | 'reset'>()
  expectTypeOf(result.current.props.onClick).toEqualTypeOf<() => void>()

  expect(result.current.props.type).toBe('button')
  expect(result.current.props.onClick).toBe(onClick)
  expect(result.current.disabled).toBe(true)
})

test('passes a consumer-supplied aria-disabled through', () => {
  const { result } = renderHook(() =>
    useButton<React.ComponentProps<'button'>>({ 'aria-disabled': true })
  )

  expect(result.current.props['aria-disabled']).toBe(true)
  expect(result.current.disabled).toBe(false)
})
