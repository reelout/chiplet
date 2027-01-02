import { FormContext } from '#hook/form/context'
import { useGroup } from '#hook/form/useGroup'
import { useOption, type UseOptionProps } from '#hook/form/useOption'
import { OverlayContext } from '#hook/popover/context'
import type { Overlay } from '#hook/popover/useOverlay'
import { render, renderHook } from '@testing-library/react'
import { act, createElement, createRef } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'
import { createMouseEvent as createEvent } from '../../support/createMouseEvent'

interface Props<T extends object> extends React.PropsWithChildren {
  name?: string | undefined
  defaultValue?: T | undefined
  value?: T | undefined
  multiple?: boolean | undefined
  disabled?: boolean | undefined
  onChange?: ((ev: React.SyntheticEvent<HTMLDivElement>, value: T) => void) | undefined
}

function Page<T extends object>(props: Props<T>) {
  const { name, defaultValue, value, multiple, disabled, onChange, ...attrs } =
    useGroup(props).props

  return <div {...attrs} />
}

interface ItemProps extends Omit<UseOptionProps, 'ref' | 'value'> {
  children?: React.ReactNode | undefined
  ref?: React.Ref<HTMLDivElement> | undefined
  value: string
}

function Option(props: ItemProps) {
  const option = useOption(props)
  const { children, value, ...attrs } = option.props

  return (
    <div {...attrs} data-value={value}>
      {children}
    </div>
  )
}

test('returns option props and omits consumed form props', () => {
  const { result } = renderHook(() =>
    useOption({
      id: 'item',
      className: 'root',
      name: 'size',
      value: 'medium',
      defaultSelected: false,
      selected: false,
      multiple: false,
      disabled: false,
    })
  )

  expectTypeOf(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.selected).toBe(false)
  expect(result.current.disabled).toBe(false)
  expect(result.current.props).toMatchObject({
    id: 'item',
    className: 'root',
    role: 'option',
    value: 'medium',
    'aria-selected': false,
  })

  for (const key of [
    'name',
    'defaultChecked',
    'checked',
    'defaultSelected',
    'selected',
    'multiple',
    'onChange',
    'disabled',
  ]) {
    expect(result.current.props).not.toHaveProperty(key)
  }
})

test('preserves an explicit role', () => {
  const { result } = renderHook(() => useOption({ role: 'menuitem', value: '1' }))

  expect(result.current.props.role).toBe('menuitem')
})

test('types inline event handlers with Element targets', () => {
  renderHook(() =>
    useOption({
      value: '1',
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
  const onChange = vi.fn()
  const onClick = vi.fn()

  const { result } = renderHook(() =>
    useOption({
      value: '1',
      defaultSelected: false,
      multiple: true,
      disabled: true,
      onChange,
      onClick,
    })
  )

  expect(result.current.disabled).toBe(true)
  expect(result.current.selected).toBeUndefined()
  expect(result.current.props).toMatchObject({
    role: 'option',
    'aria-selected': undefined,
    'aria-disabled': true,
    tabIndex: -1,
    onClick: undefined,
  })
  expect(result.current.props).not.toHaveProperty('disabled')
})

test('tracks the selected prop while controlled', async () => {
  let selected: boolean | undefined = undefined
  const onChange = vi.fn()

  const { result, rerender } = renderHook(() =>
    useOption({
      name: 'name',
      value: '1',
      selected,
      multiple: true,
      onChange,
    })
  )

  expect(result.current.selected).toBeUndefined()

  selected = true
  rerender()
  expect(result.current.selected).toBe(true)

  selected = false
  rerender()
  expect(result.current.selected).toBe(false)

  await act(() => result.current.props.onClick?.(createEvent({})))

  expect(result.current.selected).toBe(false)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ detail: 0 }), true)
})

test('reports click and change events without a form context', async () => {
  const onChange = vi.fn()
  const onClick = vi.fn()

  const { result } = renderHook(() =>
    useOption({
      name: 'name',
      value: '1',
      defaultSelected: false,
      onChange,
      onClick,
    })
  )

  expect(result.current.selected).toBeUndefined()

  await act(() => result.current.props.onClick?.(createEvent({ detail: 1 })))

  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ detail: 1 }), true)
  expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ detail: 1 }))
})

test('ignores a click when onClick prevents the default', async () => {
  const onChange = vi.fn()
  const onClick = vi.fn().mockImplementationOnce((ev) => ev.preventDefault())
  const item = createRef<HTMLDivElement>()

  render(
    <Page name='name' defaultValue={undefined} onChange={onChange}>
      <Option name='name' value='1' ref={item} onClick={onClick}>
        Item 1
      </Option>
    </Page>
  )

  await act(() => item.current?.click())

  expect(item.current).toHaveAttribute('aria-selected', 'false')
  expect(onChange).not.toHaveBeenCalled()
  expect(onClick).toHaveBeenCalledTimes(1)

  await act(() => item.current?.click())

  expect(item.current).toHaveAttribute('aria-selected', 'true')
  expect(onChange).toHaveBeenCalledTimes(1)
})

test('keeps the value unchanged when change is prevented', async () => {
  const onChange = vi.fn().mockImplementationOnce((ev) => ev.preventDefault())
  const groupOnChange = vi.fn()
  const item = createRef<HTMLDivElement>()

  render(
    <Page name='name' defaultValue={undefined} onChange={groupOnChange}>
      <Option name='name' value='1' ref={item} onChange={onChange}>
        Item 1
      </Option>
    </Page>
  )

  await act(() => item.current?.click())

  expect(item.current).toHaveAttribute('aria-selected', 'false')
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(groupOnChange).not.toHaveBeenCalled()
})

test('closes the overlay after a single selection change unless disabled by multiple', async () => {
  const toggle = vi.fn()
  const overlay = { toggle } as Partial<Overlay> as Overlay
  const onChange = vi.fn()

  function Wrapper(props: React.PropsWithChildren) {
    return createElement(OverlayContext, { value: overlay }, props.children)
  }

  const single = renderHook(
    () => useOption({ name: 'name', value: '1', defaultSelected: false, onChange }),
    { wrapper: Wrapper }
  )

  await act(() => single.result.current.props.onClick?.(createEvent({ detail: 1 })))

  expect(toggle).toHaveBeenCalledWith(expect.objectContaining({ detail: 1 }), false, 'close')

  toggle.mockClear()

  const multiple = renderHook(
    () =>
      useOption({
        name: 'name',
        value: '1',
        defaultSelected: false,
        multiple: true,
        onChange,
      }),
    { wrapper: Wrapper }
  )

  await act(() => multiple.result.current.props.onClick?.(createEvent({ detail: 1 })))

  expect(toggle).not.toHaveBeenCalled()

  toggle.mockClear()

  const preventedClick = renderHook(
    () =>
      useOption({
        name: 'name',
        value: '1',
        defaultSelected: false,
        onClick: vi.fn().mockImplementationOnce((ev) => ev.preventDefault()),
        onChange,
      }),
    { wrapper: Wrapper }
  )

  await act(() => preventedClick.result.current.props.onClick?.(createEvent({ detail: 1 })))

  expect(toggle).not.toHaveBeenCalled()

  const preventedChange = renderHook(
    () =>
      useOption({
        name: 'name',
        value: '1',
        defaultSelected: false,
        onChange: vi.fn().mockImplementationOnce((ev) => ev.preventDefault()),
      }),
    { wrapper: Wrapper }
  )

  await act(() => preventedChange.result.current.props.onClick?.(createEvent({ detail: 1 })))

  expect(toggle).not.toHaveBeenCalled()
})

function formWrapper(name: string, value: Record<string, unknown>) {
  const onChange = vi.fn() as unknown as NonNullable<
    React.ContextType<typeof FormContext>
  >['onChange']

  return function Wrapper(props: React.PropsWithChildren) {
    return createElement(FormContext, { value: { name, value, onChange } }, props.children)
  }
}

test('inherits the group name and selected state from context', () => {
  expect(
    renderHook(() => useOption({ value: '1' }), { wrapper: formWrapper('size', {}) }).result.current
  ).toMatchObject({
    selected: false,
    props: {
      role: 'option',
      value: '1',
      'aria-selected': false,
    },
  })

  expect(
    renderHook(() => useOption({ value: '1' }), { wrapper: formWrapper('size', { size: '1' }) })
      .result.current
  ).toMatchObject({
    selected: true,
    props: {
      role: 'option',
      value: '1',
      'aria-selected': true,
    },
  })
})

test('falls back to defaultSelected when the group context value is absent', () => {
  const { result } = renderHook(() => useOption({ value: 'medium', defaultSelected: true }), {
    wrapper: formWrapper('size', {}),
  })

  expect(result.current.selected).toBe(true)
  expect(result.current.props['aria-selected']).toBe(true)
})

test('uses the group default value while uncontrolled', () => {
  const onChange = vi.fn()
  const item = createRef<HTMLDivElement>()

  render(
    <Page name='name' defaultValue={'1'} onChange={onChange}>
      <Option name='name' value='1' ref={item}>
        Item 1
      </Option>
    </Page>
  )

  expect(item.current).toHaveAttribute('aria-selected', 'true')
})

test('selects one option at a time when uncontrolled', async () => {
  const spy = vi.fn()
  const item1 = createRef<HTMLDivElement>()
  const item2 = createRef<HTMLDivElement>()
  const item3 = createRef<HTMLDivElement>()

  render(
    <Page name='name' defaultValue={undefined} onChange={spy}>
      <Option name='name' value='1' ref={item1}>
        Item 1
      </Option>
      <Option name='name' value='2' ref={item2}>
        Item 2
      </Option>
      <Option name='name' value='3' ref={item3} disabled={true}>
        Item 3
      </Option>
    </Page>
  )

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item1.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item1.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item2.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'true')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item3.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'true')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  expect(spy).toHaveBeenCalledTimes(2)
  expect(spy).toHaveBeenNthCalledWith(1, expect.objectContaining({ defaultPrevented: false }), '1')
  expect(spy).toHaveBeenNthCalledWith(2, expect.objectContaining({ defaultPrevented: false }), '2')
})

test('keeps the selected option from the controlled group value', async () => {
  const spy = vi.fn()
  const item1 = createRef<HTMLDivElement>()
  const item2 = createRef<HTMLDivElement>()
  const item3 = createRef<HTMLDivElement>()

  render(
    <Page name='name' value={'1'} onChange={spy}>
      <Option name='name' value='1' ref={item1}>
        Item 1
      </Option>
      <Option name='name' value='2' ref={item2}>
        Item 2
      </Option>
      <Option name='name' value='3' ref={item3} disabled={true}>
        Item 3
      </Option>
    </Page>
  )

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item2.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item3.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  expect(spy).toHaveBeenCalledTimes(1)
  expect(spy).toHaveBeenCalledWith(expect.objectContaining({ defaultPrevented: false }), '2')
})

test('toggles multiple options when uncontrolled', async () => {
  const spy = vi.fn()
  const item1 = createRef<HTMLDivElement>()
  const item2 = createRef<HTMLDivElement>()
  const item3 = createRef<HTMLDivElement>()

  render(
    <Page name='name' defaultValue={undefined} multiple={true} onChange={spy}>
      <Option name='name' value='1' ref={item1}>
        Item 1
      </Option>
      <Option name='name' value='2' ref={item2}>
        Item 2
      </Option>
      <Option name='name' value='3' ref={item3} disabled={true}>
        Item 3
      </Option>
    </Page>
  )

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item1.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item1.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item2.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'true')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item3.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'false')
  expect(item2.current).toHaveAttribute('aria-selected', 'true')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item1.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'true')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item2.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  expect(spy).toHaveBeenCalledTimes(5)
  expect(spy).toHaveBeenNthCalledWith(1, expect.objectContaining({ defaultPrevented: false }), [
    '1',
  ])
  expect(spy).toHaveBeenNthCalledWith(2, expect.objectContaining({ defaultPrevented: false }), [])
  expect(spy).toHaveBeenNthCalledWith(3, expect.objectContaining({ defaultPrevented: false }), [
    '2',
  ])
  expect(spy).toHaveBeenNthCalledWith(4, expect.objectContaining({ defaultPrevented: false }), [
    '2',
    '1',
  ])
  expect(spy).toHaveBeenNthCalledWith(5, expect.objectContaining({ defaultPrevented: false }), [
    '1',
  ])
})

test('appends to the reported value without changing the controlled selection', async () => {
  const spy = vi.fn()
  const item1 = createRef<HTMLDivElement>()
  const item2 = createRef<HTMLDivElement>()
  const item3 = createRef<HTMLDivElement>()

  render(
    <Page name='name' value={['1']} multiple={true} onChange={spy}>
      <Option name='name' value='1' ref={item1}>
        Item 1
      </Option>
      <Option name='name' value='2' ref={item2}>
        Item 2
      </Option>
      <Option name='name' value='3' ref={item3} disabled={true}>
        Item 3
      </Option>
    </Page>
  )

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item2.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  await act(() => item3.current?.click())

  expect(item1.current).toHaveAttribute('aria-selected', 'true')
  expect(item2.current).toHaveAttribute('aria-selected', 'false')
  expect(item3.current).toHaveAttribute('aria-selected', 'false')

  expect(spy).toHaveBeenCalledTimes(1)
  expect(spy).toHaveBeenCalledWith(expect.objectContaining({ defaultPrevented: false }), ['1', '2'])
})
