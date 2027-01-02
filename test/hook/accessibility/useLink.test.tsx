import { useLink } from '#hook/accessibility/useLink'
import { fireEvent, render, renderHook } from '@testing-library/react'
import { expect, expectTypeOf, test, vi } from 'vitest'

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  disabled?: boolean | undefined
}

function Page(props: {
  disabled: boolean
  onClick?: React.MouseEventHandler<HTMLAnchorElement> | undefined
}) {
  const link = useLink<LinkProps>(props)

  return (
    <a data-testid='link' {...link.props}>
      Link
    </a>
  )
}

test('moves disabled out of the anchor props and normalizes href/tabIndex/aria-disabled', () => {
  const { result } = renderHook(() => useLink<LinkProps>({ href: '/foo', disabled: true }))

  expect(result.current.disabled).toBe(true)
  expect(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.props.href).toBeUndefined()
  expect(result.current.props.tabIndex).toBe(-1)
  expect(result.current.props['aria-disabled']).toBe(true)
})

test('keeps href and native tab order while enabled', () => {
  const { result } = renderHook(() => useLink<LinkProps>({ href: '/foo' }))

  expect(result.current.disabled).toBe(false)
  expect(result.current.props.href).toBe('/foo')
  expect(result.current.props.tabIndex).toBeUndefined()
  expect(result.current.props['aria-disabled']).toBeUndefined()
})

test('keeps an explicit tabIndex while enabled and forces -1 while disabled', () => {
  let disabled: boolean | undefined = undefined

  const { result, rerender } = renderHook(() =>
    useLink<LinkProps>({ disabled, href: '/foo', tabIndex: 2 })
  )

  expect(result.current.props.tabIndex).toBe(2)

  disabled = true
  rerender()

  expect(result.current.props.tabIndex).toBe(-1)
})

test('defaults rel to noopener noreferrer', () => {
  const { result } = renderHook(() => useLink<LinkProps>({ href: '/foo' }))

  expect(result.current.props.rel).toBe('noopener noreferrer')
})

test('preserves an explicit rel', () => {
  const { result } = renderHook(() => useLink<LinkProps>({ href: '/foo', rel: 'nofollow' }))

  expect(result.current.props.rel).toBe('nofollow')
})

test('exposes the normalized props for a narrow input', () => {
  const { result } = renderHook(() => useLink({ href: '/foo' }))

  expectTypeOf(result.current.props.href).toEqualTypeOf<string | undefined>()
  expectTypeOf(result.current.props.rel).toEqualTypeOf<string>()
  expectTypeOf(result.current.props.tabIndex).toEqualTypeOf<number | undefined>()
  expectTypeOf(result.current.props['aria-disabled']).toEqualTypeOf<boolean | undefined>()
  expectTypeOf(result.current.props).not.toHaveProperty('disabled')

  expect(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.props.href).toBe('/foo')
  expect(result.current.props.rel).toBe('noopener noreferrer')
  expect(result.current.props.tabIndex).toBeUndefined()
  expect(result.current.props['aria-disabled']).toBeUndefined()
})

test('types inline event handlers with Element targets', () => {
  renderHook(() =>
    useLink({
      href: '/foo',
      onClick: (ev) => {
        expectTypeOf(ev).toEqualTypeOf<React.MouseEvent<Element>>()
        expectTypeOf(ev.currentTarget).toEqualTypeOf<EventTarget & Element>()
      },
      onClickCapture: (ev) => {
        expectTypeOf(ev).toEqualTypeOf<React.MouseEvent<Element>>()
        expectTypeOf(ev.currentTarget).toEqualTypeOf<EventTarget & Element>()
      },
    })
  )
})

test('passes click handlers through while enabled', () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()

  const { result } = renderHook(() => useLink<LinkProps>({ href: '/foo', onClick, onClickCapture }))

  expect(result.current.props.onClick).toBe(onClick)
  expect(result.current.props.onClickCapture).toBe(onClickCapture)
})

test('drops click handlers while disabled', () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()

  const { result } = renderHook(() =>
    useLink<LinkProps>({ disabled: true, onClick, onClickCapture })
  )

  expect(result.current.props.onClick).toBeUndefined()
  expect(result.current.props.onClickCapture).toBeUndefined()
})

test('ignores clicks while disabled', () => {
  const onClick = vi.fn()

  const { getByTestId, rerender } = render(<Page disabled={false} onClick={onClick} />)

  fireEvent.click(getByTestId('link'))

  expect(onClick).toHaveBeenCalledTimes(1)

  rerender(<Page disabled={true} onClick={onClick} />)

  fireEvent.click(getByTestId('link'))

  expect(onClick).toHaveBeenCalledTimes(1)
})
