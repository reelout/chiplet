import { FormContext } from '#hook/form/context'
import type { ChangeCallback } from '#hook/form/useDefault'
import { useMenuItemRadio, type UseMenuItemRadioProps } from '#hook/menu/useMenuItemRadio'
import { OverlayContext } from '#hook/popover/context'
import type { Overlay } from '#hook/popover/useOverlay'
import { renderHook } from '@testing-library/react'
import { act, createElement } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'
import { createMouseEvent } from '../../support/createMouseEvent'

test('returns menuitemradio props and closes the overlay on change', async () => {
  const overlay = { toggle: vi.fn() } as Partial<Overlay> as Overlay
  const onChange = vi.fn()
  const onClick = vi.fn()

  function Wrapper(props: React.PropsWithChildren) {
    return createElement(OverlayContext, { value: overlay }, props.children)
  }

  const { result } = renderHook(
    () =>
      useMenuItemRadio({
        id: 'item',
        className: 'root',
        name: 'size',
        value: 'medium',
        defaultChecked: false,
        checked: false,
        disabled: false,
        onChange,
        onClick,
      }),
    { wrapper: Wrapper }
  )

  expectTypeOf<UseMenuItemRadioProps>().not.toHaveProperty('multiple')
  expectTypeOf(result.current.props).not.toHaveProperty('multiple')
  expectTypeOf(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.checked).toBe(false)
  expect(result.current.disabled).toBe(false)
  expect(result.current.props).toMatchObject({
    id: 'item',
    className: 'root',
    role: 'menuitemradio',
    'aria-checked': false,
  })

  for (const key of [
    'name',
    'value',
    'defaultChecked',
    'checked',
    'multiple',
    'onChange',
    'disabled',
  ]) {
    expect(result.current.props).not.toHaveProperty(key)
  }

  await act(() => result.current.props.onClick?.(createMouseEvent({ detail: 1 })))

  expect(onClick).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ detail: 1 }), true)
  expect(overlay.toggle).toHaveBeenCalledWith(
    expect.objectContaining({ detail: 1 }),
    false,
    'close'
  )
})

test('preserves an explicit role', () => {
  const { result } = renderHook(() =>
    useMenuItemRadio({
      role: 'menuitem',
      name: 'size',
      value: 'medium',
      checked: false,
    })
  )

  expect(result.current.props.role).toBe('menuitem')
})

test('types inline event handlers with Element targets', () => {
  renderHook(() =>
    useMenuItemRadio({
      name: 'size',
      value: 'medium',
      checked: false,
      onClick: (ev) => {
        expectTypeOf(ev).toEqualTypeOf<React.MouseEvent<Element>>()
        expectTypeOf(ev.currentTarget).toEqualTypeOf<EventTarget & Element>()
      },
      onKeyDown: (ev) => {
        expectTypeOf(ev).toEqualTypeOf<React.KeyboardEvent<Element>>()
        expectTypeOf(ev.currentTarget).toEqualTypeOf<EventTarget & Element>()
      },
    })
  )
})

test('returns disabled state and drops interaction props', () => {
  const onChange = vi.fn()
  const onClick = vi.fn()

  const { result } = renderHook(() =>
    useMenuItemRadio({
      name: 'size',
      value: 'medium',
      checked: false,
      disabled: true,
      onChange,
      onClick,
    })
  )

  expect(result.current.disabled).toBe(true)
  expect(result.current.checked).toBe(false)
  expect(result.current.props).toMatchObject({
    role: 'menuitemradio',
    'aria-checked': false,
    'aria-disabled': true,
    tabIndex: -1,
    onClick: undefined,
  })
  expect(result.current.props).not.toHaveProperty('disabled')
})

test('derives checked state from the menu form context', () => {
  const onChange = vi.fn() as ChangeCallback<
    React.SyntheticEvent,
    React.SetStateAction<Record<string, unknown>>
  >
  const context = {
    value: { size: 'medium' },
    onChange,
  }

  function Wrapper(props: React.PropsWithChildren) {
    return createElement(FormContext, { value: context }, props.children)
  }

  const { result } = renderHook(
    () =>
      useMenuItemRadio({
        name: 'size',
        value: 'medium',
      }),
    { wrapper: Wrapper }
  )

  expect(result.current.checked).toBe(true)
  expect(result.current.props['aria-checked']).toBe(true)
  expect(result.current.props.role).toBe('menuitemradio')
})
