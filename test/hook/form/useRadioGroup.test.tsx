import type { ChangeCallback } from '#hook/form/useDefault'
import { useRadio } from '#hook/form/useRadio'
import { useRadioGroup } from '#hook/form/useRadioGroup'
import { render, renderHook } from '@testing-library/react'
import { act } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'

test('normalizes radiogroup props and strips form props', () => {
  const onChange = vi.fn()

  const { result } = renderHook(() =>
    useRadioGroup({
      name: 'size',
      defaultValue: 'medium',
      multiple: true,
      disabled: undefined,
      onChange,
      className: 'root',
    })
  )

  expect(result.current.name).toBe('size')
  expect(result.current.value).toBe('medium')
  expect(result.current.disabled).toBeUndefined()
  expect(result.current.context).toMatchObject({
    name: 'size',
    multiple: false,
  })
  expect(result.current.props).toMatchObject({
    name: 'size',
    role: 'radiogroup',
    className: 'root',
  })
  expect(result.current.props).not.toHaveProperty('defaultValue')
  expect(result.current.props).not.toHaveProperty('value')
  expect(result.current.props).not.toHaveProperty('multiple')
  expect(result.current.props).not.toHaveProperty('onChange')
  expect(result.current.props.children).toEqual(expect.any(Object))
})

test('generates a name and allows role and disabled overrides', () => {
  const generated = renderHook(() => useRadioGroup({ defaultValue: 'medium' })).result

  expect(generated.current.name).toEqual(expect.stringMatching(/^group-[a-z0-9]{8}$/))
  expect(generated.current.props).toMatchObject({
    name: generated.current.name,
    role: 'radiogroup',
  })

  const overridden = renderHook(() =>
    useRadioGroup({ defaultValue: 'medium', role: 'presentation', disabled: true })
  ).result

  expect(overridden.current.disabled).toBe(true)
  expect(overridden.current.props).toMatchObject({
    role: 'presentation',
    disabled: true,
  })
})

function Radio(props: { value: string }) {
  const radio = useRadio({ value: props.value })

  return <input aria-label={props.value} {...radio.props} />
}

function Page(
  props: React.PropsWithChildren<{
    defaultValue?: string | undefined
    value?: string | undefined
    onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, string> | undefined
  }>
) {
  const group = useRadioGroup(props)

  return <fieldset {...group.props} />
}

test('selects one value in the uncontrolled group', async () => {
  const onChange = vi.fn()

  const { getByRole } = render(
    <Page defaultValue='small' onChange={onChange}>
      <Radio value='small' />
      <Radio value='medium' />
      <Radio value='large' />
    </Page>
  )
  const small = getByRole('radio', { name: 'small' }) as HTMLInputElement
  const medium = getByRole('radio', { name: 'medium' }) as HTMLInputElement

  expect(small).toBeChecked()
  expect(medium).not.toBeChecked()

  await act(() => medium.click())

  expect(small).not.toBeChecked()
  expect(medium).toBeChecked()
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: medium }), 'medium')
})

test('keeps the selected value from the controlled group value', async () => {
  const onChange = vi.fn()

  const { getByRole } = render(
    <Page value='small' onChange={onChange}>
      <Radio value='small' />
      <Radio value='medium' />
      <Radio value='large' />
    </Page>
  )
  const small = getByRole('radio', { name: 'small' }) as HTMLInputElement
  const medium = getByRole('radio', { name: 'medium' }) as HTMLInputElement

  expect(small).toBeChecked()
  expect(medium).not.toBeChecked()

  await act(() => medium.click())

  expect(small).toBeChecked()
  expect(medium).not.toBeChecked()
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: medium }), 'medium')
})

test('exposes normalized props for a narrow input', () => {
  const onChange: ChangeCallback<React.SyntheticEvent, string> = vi.fn()
  const props: {
    defaultValue: string
    multiple: boolean
    onChange: ChangeCallback<React.SyntheticEvent, string>
    className: string
  } = {
    defaultValue: 'medium',
    multiple: true,
    onChange,
    className: 'root',
  }

  const { result } = renderHook(() => useRadioGroup(props))

  expectTypeOf(result.current.name).toEqualTypeOf<string>()
  expectTypeOf(result.current.value).toEqualTypeOf<string | undefined>()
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
