import { FormContext } from '#hook/form/context'
import type { ChangeCallback } from '#hook/form/useDefault'
import { useForm } from '#hook/form/useForm'
import { useInput, type UseInputProps } from '#hook/form/useInput'
import { fireEvent, render, renderHook } from '@testing-library/react'
import { createRef, type PropsWithChildren } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('normalizes defaults and forwards native props', () => {
  const ref = createRef<HTMLInputElement>()
  const { result } = renderHook(() =>
    useInput({
      name: 'query',
      ref,
      className: 'root',
    })
  )

  expect(result.current.props).toMatchObject({
    name: 'query',
    defaultValue: '',
    className: 'root',
    ref,
  })
  expect(result.current.props.value).toBeUndefined()
  expect(result.current.props).not.toHaveProperty('multiple')
})

test('replaces defaultValue when a value is provided', () => {
  const { result } = renderHook(() =>
    useInput({ name: 'query', defaultValue: 'initial', value: 'controlled' })
  )

  expect(result.current.props).toEqual({
    name: 'query',
    defaultValue: undefined,
    value: 'controlled',
    onChange: expect.any(Function),
  })
})

test('reads and writes value through the form context', () => {
  const onFormChange = vi.fn()
  const onChange = vi.fn()

  function Wrapper({ children }: PropsWithChildren) {
    const form = useForm({
      defaultValue: { query: 'hello' },
      children,
      onChange: onFormChange,
    })

    return <>{form.children}</>
  }

  function Page() {
    const input = useInput({ name: 'query', onChange })
    const { onChange: handleChange, ...attrs } = input.props

    return (
      <input
        aria-label='Query'
        {...attrs}
        onChange={(ev) => handleChange?.(ev, ev.currentTarget.value)}
      />
    )
  }

  const { getByRole } = render(<Page />, { wrapper: Wrapper })
  const input = getByRole('textbox') as HTMLInputElement

  expect(input).toHaveValue('hello')

  fireEvent.change(input, { target: { value: 'next' } })

  expect(input).toHaveValue('next')
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: input }), 'next')
  expect(onFormChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ target: input }),
    { query: 'next' },
    'query'
  )
})

test('preserves an explicit native multiple prop', () => {
  const props: UseInputProps & { multiple?: boolean | undefined } = {
    name: 'files',
    multiple: true,
  }
  const { result } = renderHook(() => useInput(props))

  expect(result.current.props).toHaveProperty('multiple', true)
})

test('does not forward multiple from the form context', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'form',
          value: { query: '' },
          multiple: true,
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { result } = renderHook(() => useInput({ name: 'query' }), {
    wrapper: Wrapper,
  })

  expect(result.current.props).not.toHaveProperty('multiple')
  expect(result.current.props.value).toBe('')
})

test('inherits name and disabled from the form context and defaults the value to empty', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'query',
          value: {},
          multiple: true,
          disabled: true,
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { result } = renderHook(() => useInput({}), { wrapper: Wrapper })

  expect(result.current.props).toMatchObject({
    name: 'query',
    disabled: true,
    value: '',
  })
  expect(result.current.props.defaultValue).toBeUndefined()
  expect(result.current.props).not.toHaveProperty('multiple')
})

test('exposes normalized props for a narrow input', () => {
  const onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, string> = vi.fn()
  const props: {
    name: string
    defaultValue: string
    value: string | undefined
    className: string
    onChange: ChangeCallback<React.ChangeEvent<HTMLInputElement>, string>
  } = {
    name: 'query',
    defaultValue: 'initial',
    value: undefined,
    className: 'root',
    onChange,
  }
  const { result } = renderHook(() => useInput(props))

  expectTypeOf(result.current.props.className).toEqualTypeOf<string>()
  expectTypeOf(result.current.props.onChange).toEqualTypeOf<
    ChangeCallback<React.ChangeEvent<HTMLInputElement>, string>
  >()
  expectTypeOf(result.current.props).not.toHaveProperty('multiple')
})
