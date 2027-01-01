import { FormContext } from '#hook/form/context'
import type { ChangeCallback } from '#hook/form/useDefault'
import { useMenuItemCheckbox, type UseMenuItemCheckboxProps } from '#hook/menu/useMenuItemCheckbox'
import { renderHook } from '@testing-library/react'
import { act, createElement } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'
import { createMouseEvent } from '../../support/createMouseEvent'

test('returns menuitemcheckbox props and omits consumed form props', async () => {
  const onChange = vi.fn()
  const onClick = vi.fn()

  const { result } = renderHook(() =>
    useMenuItemCheckbox({
      id: 'item',
      className: 'root',
      name: 'style',
      value: 'bold',
      defaultChecked: false,
      checked: false,
      disabled: false,
      onChange,
      onClick,
    })
  )

  expectTypeOf<UseMenuItemCheckboxProps>().not.toHaveProperty('multiple')
  expectTypeOf(result.current.props).not.toHaveProperty('multiple')
  expectTypeOf(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.checked).toBe(false)
  expect(result.current.disabled).toBe(false)
  expect(result.current.props).toMatchObject({
    id: 'item',
    className: 'root',
    role: 'menuitemcheckbox',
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
})

test('preserves an explicit role', () => {
  const { result } = renderHook(() =>
    useMenuItemCheckbox({
      role: 'menuitem',
      name: 'style',
      value: 'bold',
      checked: false,
    })
  )

  expect(result.current.props.role).toBe('menuitem')
})

test('types inline event handlers with Element targets', () => {
  renderHook(() =>
    useMenuItemCheckbox({
      name: 'style',
      value: 'bold',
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

test('returns disabled state and drops interaction props while disabled', () => {
  const onClick = vi.fn()
  const onChange = vi.fn()

  const { result } = renderHook(() =>
    useMenuItemCheckbox({
      name: 'style',
      value: 'bold',
      checked: false,
      disabled: true,
      onChange,
      onClick,
    })
  )

  expect(result.current.disabled).toBe(true)
  expect(result.current.checked).toBe(false)
  expect(result.current.props).toMatchObject({
    role: 'menuitemcheckbox',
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
    value: { style: ['bold'] },
    onChange,
  }

  function Wrapper(props: React.PropsWithChildren) {
    return createElement(FormContext, { value: context }, props.children)
  }

  const { result } = renderHook(
    () =>
      useMenuItemCheckbox({
        name: 'style',
        value: 'bold',
      }),
    { wrapper: Wrapper }
  )

  expect(result.current.checked).toBe(true)
  expect(result.current.props['aria-checked']).toBe(true)
  expect(result.current.props.role).toBe('menuitemcheckbox')
})
