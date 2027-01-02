import { FormContext } from '#hook/form/context'
import type { ChangeCallback } from '#hook/form/useDefault'
import { useForm } from '#hook/form/useForm'
import { useSwitch, type UseSwitchProps } from '#hook/form/useSwitch'
import { render, renderHook } from '@testing-library/react'
import { act, createRef, type PropsWithChildren } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('normalizes props and ref for a native switch input', () => {
  const onChange = vi.fn()
  const ref = createRef<HTMLInputElement>()

  const { result } = renderHook(() =>
    useSwitch({
      name: 'notifications',
      value: 'on',
      ref,
      onChange,
    })
  )

  expect(result.current.props).toMatchObject({
    type: 'checkbox',
    role: 'switch',
    name: 'notifications',
    value: 'on',
    defaultChecked: false,
  })
  expect(result.current.props.ref).toBe(ref)
  expect(result.current.props.checked).toBeUndefined()
  expect(result.current.checked).toBeUndefined()
  expect(result.current.disabled).toBe(false)
})

test('tracks the checked prop while controlled', () => {
  let checked: boolean | undefined = true

  const { result, rerender } = renderHook(() => useSwitch({ name: 'notifications', checked }))

  expect(result.current.checked).toBe(true)
  expect(result.current.props.checked).toBe(true)
  expect(result.current.props.defaultChecked).toBeUndefined()

  checked = false
  rerender()

  expect(result.current.checked).toBe(false)
  expect(result.current.props.checked).toBe(false)
  expect(result.current.props.defaultChecked).toBeUndefined()
})

test('supports uncontrolled defaultChecked', () => {
  function Page() {
    const control = useSwitch({ defaultChecked: true })

    return <input aria-label='Notifications' {...control.props} />
  }

  const { getByRole } = render(<Page />)

  expect(getByRole('switch')).toBeChecked()
})

test('adapts native change events and ignores disabled changes', () => {
  const onChange = vi.fn()

  function Page(props: { disabled?: boolean | undefined }) {
    const control = useSwitch({ disabled: props.disabled, onChange })

    return <input aria-label='Notifications' {...control.props} />
  }

  const { getByRole, rerender } = render(<Page />)
  const el = getByRole('switch') as HTMLInputElement

  expect(el).toBeInstanceOf(HTMLInputElement)
  expect(el).toHaveAttribute('type', 'checkbox')
  expect(el).toHaveAttribute('role', 'switch')

  act(() => el.click())

  expect(el).toBeChecked()
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: el }), true)

  act(() => el.click())

  expect(el).not.toBeChecked()
  expect(onChange).toHaveBeenCalledTimes(2)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: el }), false)

  onChange.mockClear()
  rerender(<Page disabled={true} />)

  expect(el).toBeDisabled()
  act(() => el.click())

  expect(onChange).not.toHaveBeenCalled()
})

test('forwards the ref to the native input', () => {
  const ref = createRef<HTMLInputElement>()

  function Page() {
    const control = useSwitch({ ref })

    return <input aria-label='Notifications' {...control.props} />
  }

  const { getByRole } = render(<Page />)

  expect(ref.current).toBe(getByRole('switch'))
})

test('submits name and optional value through the native form', () => {
  function Page(props: { value?: string | undefined }) {
    const control = useSwitch({ name: 'notifications', value: props.value })

    return (
      <form>
        <input aria-label='Notifications' {...control.props} />
      </form>
    )
  }

  const { container, getByRole, rerender } = render(<Page />)
  const el = getByRole('switch') as HTMLInputElement
  const form = container.querySelector('form') as HTMLFormElement

  expect(new FormData(form).get('notifications')).toBeNull()

  act(() => el.click())

  expect(new FormData(form).get('notifications')).toBe('on')

  rerender(<Page value='enabled' />)

  expect(new FormData(form).get('notifications')).toBe('enabled')

  act(() => el.click())

  expect(new FormData(form).get('notifications')).toBeNull()
})

test('reads and writes checked state through the form context', async () => {
  const onFormChange = vi.fn()

  function Wrapper({ children }: PropsWithChildren) {
    const form = useForm({
      defaultValue: { notifications: false },
      children,
      onChange: onFormChange,
    })

    return <>{form.children}</>
  }

  function Page() {
    const control = useSwitch({ name: 'notifications' })

    return <input aria-label='Notifications' {...control.props} />
  }

  const { getByRole } = render(<Page />, { wrapper: Wrapper })
  const el = getByRole('switch') as HTMLInputElement

  expect(el).not.toBeChecked()

  await act(async () => {
    el.click()
  })

  expect(el).toBeChecked()
  expect(onFormChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ target: el }),
    { notifications: true },
    'notifications'
  )

  await act(async () => {
    el.click()
  })

  expect(el).not.toBeChecked()
  expect(onFormChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ target: el }),
    { notifications: false },
    'notifications'
  )
})

test('defaults checked to false in form context when the field value is missing', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'notifications',
          value: {},
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { result } = renderHook(() => useSwitch({ name: 'notifications' }), {
    wrapper: Wrapper,
  })

  expect(result.current.checked).toBe(false)
  expect(result.current.props.checked).toBe(false)
  expect(result.current.props.defaultChecked).toBeUndefined()
})

test('inherits name and disabled state from the form context', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'notifications',
          value: { notifications: false },
          disabled: true,
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { result } = renderHook(() => useSwitch({}), { wrapper: Wrapper })

  expect(result.current.props.name).toBe('notifications')
  expect(result.current.props.disabled).toBe(true)
  expect(result.current.checked).toBe(false)
  expect(result.current.disabled).toBe(true)
})

test('ignores onChange while disabled', () => {
  const onChange = vi.fn()
  const { result } = renderHook(() => useSwitch({ disabled: true, onChange }))

  act(() => {
    result.current.props.onChange?.({} as unknown as React.ChangeEvent<HTMLInputElement>)
  })

  expect(onChange).not.toHaveBeenCalled()
})

test('strips a caller-supplied multiple prop', () => {
  const props = { name: 'notifications', multiple: true } as unknown as UseSwitchProps
  const { result } = renderHook(() => useSwitch(props))

  expect(result.current.props).not.toHaveProperty('multiple')
})

test('strips multiple from form context props', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'notifications',
          value: { notifications: false },
          multiple: true,
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { result } = renderHook(() => useSwitch({ name: 'notifications' }), {
    wrapper: Wrapper,
  })

  expect(result.current.props).not.toHaveProperty('multiple')
})

test('accepts aria attributes in UseSwitchProps', () => {
  const props: UseSwitchProps = {
    role: 'switch',
    name: 'notifications',
    required: true,
    'aria-label': 'Notifications',
  }

  const { result } = renderHook(() => useSwitch(props))

  expect(result.current.props['aria-label']).toBe('Notifications')
  expect(result.current.props.role).toBe('switch')
  expect(result.current.props.required).toBe(true)

  const overridden = renderHook(() => useSwitch({ role: 'checkbox' })).result

  expect(overridden.current.props.role).toBe('checkbox')
})

test('exposes normalized props for a narrow input', () => {
  const onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> = vi.fn()
  const props: {
    value: string
    onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean>
    className: string
  } = {
    value: 'on',
    onChange,
    className: 'root',
  }

  const { result } = renderHook(() => useSwitch(props))

  expectTypeOf(result.current.props.type).toEqualTypeOf<'checkbox'>()
  expectTypeOf(result.current.props.role).toEqualTypeOf<React.AriaRole>()
  expectTypeOf(result.current.props.checked).toEqualTypeOf<boolean | undefined>()
  expectTypeOf(result.current.props.onChange).toEqualTypeOf<
    React.ChangeEventHandler<HTMLInputElement>
  >()
  expectTypeOf(result.current.checked).toEqualTypeOf<boolean | undefined>()
  expectTypeOf(result.current.disabled).toEqualTypeOf<boolean>()
  expectTypeOf(result.current.props.className).toEqualTypeOf<string>()

  expect(result.current.props.value).toBe('on')
  expect(result.current.props.className).toBe('root')
})
