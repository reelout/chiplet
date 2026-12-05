import { Input } from '#component/input/Input'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('disables the native input outline so it cannot cover the wrapper border', () => {
  const { getByRole } = render(<Input />)

  const input = getByRole('textbox')

  input.focus()

  expect(getComputedStyle(input).outlineStyle).toBe('none')
})
