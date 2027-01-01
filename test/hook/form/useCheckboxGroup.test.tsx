import type { ChangeCallback } from '#hook/form/useDefault'
import { useCheckboxGroup } from '#hook/form/useCheckboxGroup'
import { renderHook } from '@testing-library/react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('normalizes checkbox group props and strips form props', () => {
  const onChange = vi.fn()

  const { result } = renderHook(() =>
    useCheckboxGroup({
      name: 'style',
      defaultValue: ['bold'],
      multiple: false,
      disabled: undefined,
      onChange,
      className: 'root',
    })
  )

  expect(result.current.name).toBe('style')
  expect(result.current.value).toEqual(['bold'])
  expect(result.current.disabled).toBeUndefined()
  expect(result.current.context).toMatchObject({
    name: 'style',
    multiple: true,
  })
  expect(result.current.props).toMatchObject({
    name: 'style',
    className: 'root',
    role: 'group',
  })
  expect(result.current.props).not.toHaveProperty('defaultValue')
  expect(result.current.props).not.toHaveProperty('value')
  expect(result.current.props).not.toHaveProperty('multiple')
  expect(result.current.props).not.toHaveProperty('onChange')
  expect(result.current.props.children).toEqual(expect.any(Object))
})

test('generates a name and passes disabled through', () => {
  const generated = renderHook(() => useCheckboxGroup({ defaultValue: ['bold'] })).result

  expect(generated.current.name).toEqual(expect.stringMatching(/^group-[a-z0-9]{8}$/))
  expect(generated.current.props).toMatchObject({ name: generated.current.name })

  const disabled = renderHook(() => useCheckboxGroup({ disabled: true })).result

  expect(disabled.current.disabled).toBe(true)
  expect(disabled.current.props).toMatchObject({ disabled: true })

  const overridden = renderHook(() =>
    useCheckboxGroup({ defaultValue: ['bold'], role: 'presentation' })
  ).result

  expect(overridden.current.props.role).toBe('presentation')
})

test('exposes normalized props for a narrow input', () => {
  const onChange: ChangeCallback<React.SyntheticEvent, readonly string[]> = vi.fn()
  const props: {
    defaultValue: readonly string[]
    multiple: boolean
    onChange: ChangeCallback<React.SyntheticEvent, readonly string[]>
    className: string
  } = {
    defaultValue: ['bold'],
    multiple: false,
    onChange,
    className: 'root',
  }

  const { result } = renderHook(() => useCheckboxGroup(props))

  expectTypeOf(result.current.name).toEqualTypeOf<string>()
  expectTypeOf(result.current.value).toEqualTypeOf<readonly string[] | undefined>()
  expectTypeOf(result.current.disabled).toEqualTypeOf<boolean | undefined>()
  expectTypeOf(result.current.props.role).toEqualTypeOf<React.AriaRole>()
  expectTypeOf(result.current.props).not.toHaveProperty('defaultValue')
  expectTypeOf(result.current.props).not.toHaveProperty('value')
  expectTypeOf(result.current.props).not.toHaveProperty('multiple')
  expectTypeOf(result.current.props).not.toHaveProperty('onChange')
  expectTypeOf(result.current.props.className).toEqualTypeOf<string>()

  expect(result.current.props).not.toHaveProperty('defaultValue')
  expect(result.current.props).not.toHaveProperty('value')
  expect(result.current.props).not.toHaveProperty('multiple')
  expect(result.current.props).not.toHaveProperty('onChange')
})
