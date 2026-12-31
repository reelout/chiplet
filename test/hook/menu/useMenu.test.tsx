import { FormContext } from '#hook/form/context'
import { useMenu } from '#hook/menu/useMenu'
import { usePopover, type PopoverOptions } from '#hook/popover/usePopover'
import type { Overlay } from '#hook/popover/useOverlay'
import { render, renderHook } from '@testing-library/react'
import { createRef, use, useLayoutEffect } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'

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

test('defaults role to menu', () => {
  const { result } = renderHook(() => useMenu({}))

  expect(result.current.props).toHaveProperty('role', 'menu')
})

test('preserves an explicit role', () => {
  const { result } = renderHook(() => useMenu({ role: 'menubar' }))

  expect(result.current.props).toHaveProperty('role', 'menubar')
})

test('preserves a popover ref', () => {
  const ref = createRef<Overlay<HTMLUListElement>>()
  const props: PopoverOptions<'ul'> = { ref }

  const { result } = renderHook(() => useMenu(props))

  expect(result.current.props).toHaveProperty('ref', ref)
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

  expect(result.current.props).toHaveProperty('role', 'menu')
  expect(result.current.props).not.toHaveProperty('defaultValue')
  expect(result.current.props).not.toHaveProperty('value')
  expect(result.current.props).not.toHaveProperty('onChange')
})

test('composes with usePopover', () => {
  const options: PopoverOptions<'ul'> = { anchor: <button /> }

  const { result } = renderHook(() => {
    const menu = useMenu(options)
    const popover = usePopover<'ul'>(menu.props)

    return { menu, popover }
  })

  expect(result.current.menu.props).toHaveProperty('role', 'menu')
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
