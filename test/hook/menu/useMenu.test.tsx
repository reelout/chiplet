import { FormContext } from '#hook/form/context'
import { useMenu } from '#hook/menu/useMenu'
import { usePopover } from '#hook/popover/usePopover'
import type { Overlay } from '#hook/popover/useOverlay'
import { render, renderHook } from '@testing-library/react'
import { createRef, use, useLayoutEffect } from 'react'
import { beforeEach, expect, expectTypeOf, test, vi } from 'vitest'

let context: FormContext<{}> | null

beforeEach(() => {
  context = null
})

function Item() {
  const formContext = use(FormContext)

  useLayoutEffect(() => {
    context = formContext
  })

  return <li>Item</li>
}

function Page(props: { children?: React.ReactNode; role?: React.AriaRole | undefined }) {
  const menu = useMenu(props)

  return <ul {...menu.props} />
}

test('defaults role to menu and forwards attributes', () => {
  const { result } = renderHook(() => useMenu({ id: 'menu', className: 'root' }))

  expectTypeOf(result.current.props.role).toEqualTypeOf<React.AriaRole>()
  expect(result.current.props).toMatchObject({
    id: 'menu',
    className: 'root',
    role: 'menu',
  })
})

test('preserves an explicit role', () => {
  const { result } = renderHook(() => useMenu({ role: 'menubar' }))

  expectTypeOf(result.current.props.role).toEqualTypeOf<React.AriaRole>()
  expect(result.current.props.role).toBe('menubar')
})

test('preserves a popover ref', () => {
  const ref = createRef<Overlay<HTMLUListElement>>()

  const { result } = renderHook(() => useMenu({ ref }))

  expectTypeOf(result.current.props).toHaveProperty('ref')
  expect(result.current.props.ref).toBe(ref)
})

test('accepts form state options and removes them from the returned props', () => {
  const onChange = (ev: React.SyntheticEvent, value: { style: string[] }) => {}
  const onEvent = vi.fn()

  const { result } = renderHook(() =>
    useMenu({
      defaultValue: { style: ['bold'] },
      onChange,
    })
  )

  renderHook(() =>
    useMenu({
      onChange: (ev, value) => onEvent(ev, value),
    })
  )

  expect(result.current.props.role).toBe('menu')
  expect(result.current.props).not.toHaveProperty('defaultValue')
  expect(result.current.props).not.toHaveProperty('value')
  expect(result.current.props).not.toHaveProperty('onChange')
})

test('composes with usePopover', () => {
  const { result } = renderHook(() => {
    const menu = useMenu({ anchor: <button /> })
    const popover = usePopover(menu.props)

    return { menu, popover }
  })

  expect(result.current.menu.props.role).toBe('menu')
  expect(result.current.popover.positioned.props.role).toBe('menu')
  expect(result.current.popover.positioned.props['aria-modal']).toBeUndefined()
})

test('provides the menu form context to children', () => {
  const { getByRole } = render(
    <Page>
      <Item />
    </Page>
  )

  expect(getByRole('menu')).toHaveAttribute('role', 'menu')
  expect(context).toEqual({
    value: {},
    onChange: expect.any(Function),
  })
})
