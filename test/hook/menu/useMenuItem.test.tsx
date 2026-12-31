import { useMenuItem } from '#hook/menu/useMenuItem'
import { OverlayContext } from '#hook/popover/context'
import type { Overlay } from '#hook/popover/useOverlay'
import { renderHook } from '@testing-library/react'
import { act, createElement } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'
import { createMouseEvent } from '../../support/createMouseEvent'

test('defaults role to menuitem and returns disabled state out of tree', () => {
  const { result } = renderHook(() =>
    useMenuItem({
      disabled: true,
      id: 'item',
      className: 'root',
    })
  )

  expectTypeOf(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.disabled).toBe(true)
  expect(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.props).toMatchObject({
    id: 'item',
    className: 'root',
    role: 'menuitem',
    tabIndex: -1,
    'aria-disabled': true,
  })
})

test('preserves an explicit role', () => {
  const { result } = renderHook(() => useMenuItem({ role: 'menuitemcheckbox' }))

  expect(result.current.props.role).toBe('menuitemcheckbox')
})

test('types inline event handlers with HTMLElement targets', () => {
  renderHook(() =>
    useMenuItem({
      onClick: (ev) => {
        expectTypeOf(ev).toEqualTypeOf<React.MouseEvent<HTMLElement>>()
        expectTypeOf(ev.currentTarget).toEqualTypeOf<EventTarget & HTMLElement>()
      },
      onKeyDown: (ev) => {
        expectTypeOf(ev).toEqualTypeOf<React.KeyboardEvent<HTMLElement>>()
        expectTypeOf(ev.currentTarget).toEqualTypeOf<EventTarget & HTMLElement>()
      },
    })
  )
})

test('omits the click handler while disabled', () => {
  const onClick = vi.fn()

  const { result } = renderHook(() => useMenuItem({ disabled: true, onClick }))

  expect(result.current.disabled).toBe(true)
  expect(result.current.props.onClick).toBeUndefined()
})

test('closes the overlay when enabled and not prevented', async () => {
  const overlay = { toggle: vi.fn() } as Partial<Overlay> as Overlay
  const onClick = vi.fn()

  function Wrapper(props: React.PropsWithChildren) {
    return createElement(OverlayContext, { value: overlay }, props.children)
  }

  const { result } = renderHook(() => useMenuItem({ onClick }), { wrapper: Wrapper })

  expect(result.current.disabled).toBe(false)
  expect(result.current.props.onClick).toEqual(expect.any(Function))

  await act(() => result.current.props.onClick?.(createMouseEvent({ detail: 1 })))

  expect(onClick).toHaveBeenCalledTimes(1)
  expect(overlay.toggle).toHaveBeenCalledWith(
    expect.objectContaining({ detail: 1 }),
    false,
    'close'
  )
})
