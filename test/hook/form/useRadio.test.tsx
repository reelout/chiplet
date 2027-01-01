import type { ChangeCallback } from '#hook/form/useDefault'
import { useRadio } from '#hook/form/useRadio'
import { render, renderHook } from '@testing-library/react'
import { act } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('normalizes props for a native radio input', () => {
  const hook = renderHook(() =>
    useRadio({
      name: 'size',
      value: 'small',
      multiple: false,
      disabled: undefined,
    })
  )

  expect(hook.result.current.props).toMatchObject({
    type: 'radio',
    name: 'size',
    value: 'small',
    defaultChecked: false,
    disabled: undefined,
  })
  expect(hook.result.current.props).not.toHaveProperty('multiple')
  expect(hook.result.current.checked).toBeUndefined()
  expect(hook.result.current.disabled).toBe(false)

  const disabled = renderHook(() => useRadio({ value: 'large', disabled: true })).result

  expect(disabled.current.props.disabled).toBe(true)
  expect(disabled.current.disabled).toBe(true)
})

test('tracks the checked prop while controlled', () => {
  let checked: boolean | undefined = true

  const { result, rerender } = renderHook(() => useRadio({ name: 'size', value: 'large', checked }))

  expect(result.current.checked).toBe(true)
  expect(result.current.props.checked).toBe(true)
  expect(result.current.props.defaultChecked).toBeUndefined()

  checked = false
  rerender()

  expect(result.current.checked).toBe(false)
  expect(result.current.props.checked).toBe(false)
  expect(result.current.props.defaultChecked).toBeUndefined()
})

test('adapts native change events to the checked value', () => {
  const onChange = vi.fn()

  function Page() {
    const radio = useRadio({ name: 'size', value: 'small', onChange })

    return <input aria-label='Small' {...radio.props} />
  }

  const { getByRole } = render(<Page />)
  const el = getByRole('radio') as HTMLInputElement

  expect(el).toBeInstanceOf(HTMLInputElement)
  expect(el).toHaveAttribute('type', 'radio')

  act(() => el.click())

  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: el }), true)
})

test('keeps disabled on props and ignores native changes', () => {
  const onChange = vi.fn()

  function Page() {
    const radio = useRadio({ value: 'small', disabled: true, onChange })

    return <input aria-label='Small' {...radio.props} />
  }

  const { getByRole } = render(<Page />)
  const el = getByRole('radio') as HTMLInputElement

  expect(el).toBeDisabled()

  act(() => el.click())

  expect(onChange).not.toHaveBeenCalled()
})

test('exposes normalized props for a narrow input', () => {
  const onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> = vi.fn()
  const props: {
    value: string
    multiple: boolean
    onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean>
  } = {
    value: 'small',
    multiple: true,
    onChange,
  }

  const { result } = renderHook(() => useRadio(props))

  expectTypeOf(result.current.props.type).toEqualTypeOf<'radio'>()
  expectTypeOf(result.current.props.onChange).toEqualTypeOf<
    React.ChangeEventHandler<HTMLInputElement>
  >()
  expectTypeOf(result.current.checked).toEqualTypeOf<boolean | undefined>()
  expectTypeOf(result.current.disabled).toEqualTypeOf<boolean>()
  expectTypeOf(result.current.props).not.toHaveProperty('multiple')

  expect(result.current.props).not.toHaveProperty('multiple')
})
