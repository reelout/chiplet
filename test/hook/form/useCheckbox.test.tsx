import { useCheckbox } from '#hook/form/useCheckbox'
import type { ChangeCallback } from '#hook/form/useDefault'
import { render, renderHook } from '@testing-library/react'
import { act, createRef } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('normalizes props and ref for a native checkbox input', () => {
  const onChange = vi.fn()
  const ref = createRef<HTMLInputElement>()

  const { result } = renderHook(() =>
    useCheckbox({
      name: 'style',
      value: 'bold',
      multiple: false,
      indeterminate: true,
      ref,
      onChange,
    })
  )

  expect(result.current.props).toMatchObject({
    type: 'checkbox',
    name: 'style',
    value: 'bold',
    defaultChecked: false,
  })
  expect(result.current.props.ref).toEqual(expect.any(Object))
  expect(result.current.props).not.toHaveProperty('multiple')
  expect(result.current.props).not.toHaveProperty('indeterminate')
  expect(result.current.checked).toBeUndefined()
  expect(result.current.disabled).toBe(false)
})

test('tracks the checked prop while controlled', () => {
  let checked: boolean | undefined = true

  const { result, rerender } = renderHook(() =>
    useCheckbox({ name: 'style', value: 'bold', checked })
  )

  expect(result.current.checked).toBe(true)
  expect(result.current.props.checked).toBe(true)
  expect(result.current.props.defaultChecked).toBeUndefined()

  checked = false
  rerender()

  expect(result.current.checked).toBe(false)
  expect(result.current.props.checked).toBe(false)
  expect(result.current.props.defaultChecked).toBeUndefined()
})

test('adapts native change events and keeps disabled', () => {
  const onChange = vi.fn()

  function Page(props: { disabled?: boolean | undefined }) {
    const checkbox = useCheckbox({ value: 'bold', disabled: props.disabled, onChange })

    return <input aria-label='Bold' {...checkbox.props} />
  }

  const { getByRole, rerender } = render(<Page />)
  const el = getByRole('checkbox') as HTMLInputElement

  expect(el).toBeInstanceOf(HTMLInputElement)
  expect(el).toHaveAttribute('type', 'checkbox')

  act(() => el.click())

  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: el }), true)

  onChange.mockClear()
  rerender(<Page disabled={true} />)

  expect(el).toBeDisabled()

  act(() => el.click())

  expect(onChange).not.toHaveBeenCalled()
})

test('syncs indeterminate with the input and forwards the ref', () => {
  const ref = createRef<HTMLInputElement>()
  let checked = false
  let indeterminate = true

  function Page() {
    const checkbox = useCheckbox({ value: 'bold', checked, indeterminate, ref })

    return <input aria-label='Bold' {...checkbox.props} />
  }

  const { getByRole, rerender } = render(<Page />)
  const el = getByRole('checkbox') as HTMLInputElement

  expect(ref.current).toBe(el)
  expect(el.matches(':indeterminate')).toBe(true)

  indeterminate = false
  checked = false
  rerender(<Page />)

  expect(el.matches(':indeterminate')).toBe(false)

  indeterminate = true
  checked = true
  rerender(<Page />)

  expect(el.matches(':indeterminate')).toBe(false)

  indeterminate = true
  checked = false
  rerender(<Page />)

  expect(el.matches(':indeterminate')).toBe(true)
})

test('exposes normalized props for a narrow input', () => {
  const onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> = vi.fn()
  const props: {
    value: string
    multiple: boolean
    indeterminate: boolean
    onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean>
  } = {
    value: 'bold',
    multiple: true,
    indeterminate: true,
    onChange,
  }

  const { result } = renderHook(() => useCheckbox(props))

  expectTypeOf(result.current.props.type).toEqualTypeOf<'checkbox'>()
  expectTypeOf(result.current.props.ref).toEqualTypeOf<React.RefObject<HTMLInputElement | null>>()
  expectTypeOf(result.current.props.onChange).toEqualTypeOf<
    React.ChangeEventHandler<HTMLInputElement>
  >()
  expectTypeOf(result.current.checked).toEqualTypeOf<boolean | undefined>()
  expectTypeOf(result.current.disabled).toEqualTypeOf<boolean>()
  expectTypeOf(result.current.props).not.toHaveProperty('multiple')
  expectTypeOf(result.current.props).not.toHaveProperty('indeterminate')

  expect(result.current.props).not.toHaveProperty('multiple')
  expect(result.current.props).not.toHaveProperty('indeterminate')
})
