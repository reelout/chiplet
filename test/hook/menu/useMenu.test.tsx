import { FormContext } from '#hook/form/context'
import { useMenu } from '#hook/menu/useMenu'
import { usePopover } from '#hook/popover/usePopover'
import { render, renderHook } from '@testing-library/react'
import { use, useLayoutEffect } from 'react'
import { beforeEach, expect, expectTypeOf, test } from 'vitest'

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

  expect(result.current.props.role).toBe('menubar')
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
