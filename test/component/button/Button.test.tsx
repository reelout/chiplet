import { Button } from '#component/button/Button'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('leaves tabIndex and aria-disabled unset when disabled is undefined', () => {
  const { getByRole } = render(<Button disabled={undefined} />)

  const button = getByRole('button')

  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(button).not.toHaveAttribute('tabIndex')
  expect(button).not.toHaveAttribute('aria-disabled')
})

test('sets tabIndex to -1 and aria-disabled to true when disabled', () => {
  const { getByRole } = render(<Button disabled={true} />)

  const button = getByRole('button')

  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(button).toHaveAttribute('tabIndex', '-1')
  expect(button).toHaveAttribute('aria-disabled', 'true')
})
