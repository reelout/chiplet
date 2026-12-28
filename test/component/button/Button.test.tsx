import { Button } from '#component/button/Button'
import { fireEvent, render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

test('defaults type to button', () => {
  const { getByRole } = render(<Button />)

  expect(getByRole('button')).toHaveAttribute('type', 'button')
})

test('preserves an explicit type', () => {
  const { getByRole } = render(<Button type='submit' />)

  expect(getByRole('button')).toHaveAttribute('type', 'submit')
})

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

test('maps disabled to aria-disabled without the native attribute', () => {
  const { getByRole } = render(<Button disabled={true} />)

  const button = getByRole('button')

  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(button).toHaveAttribute('aria-disabled', 'true')
  expect(button).toHaveAttribute('tabIndex', '-1')
  expect(button).not.toHaveAttribute('disabled')
})

test('does not fire click handlers while disabled', () => {
  const onClick = vi.fn()

  const { getByRole } = render(<Button disabled={true} onClick={onClick} />)

  fireEvent.click(getByRole('button'))

  expect(onClick).not.toHaveBeenCalled()
})

test('does not submit a form while disabled', () => {
  const onSubmit = vi.fn((ev: React.FormEvent<HTMLFormElement>) => ev.preventDefault())

  const { getByRole } = render(
    <form onSubmit={onSubmit}>
      <Button type='submit' disabled={true}>
        Submit
      </Button>
    </form>
  )

  fireEvent.click(getByRole('button'))

  expect(onSubmit).not.toHaveBeenCalled()
})

test('submits a form once enabled', () => {
  const onSubmit = vi.fn((ev: React.FormEvent<HTMLFormElement>) => ev.preventDefault())

  const { getByRole } = render(
    <form onSubmit={onSubmit}>
      <Button type='submit'>Submit</Button>
    </form>
  )

  fireEvent.click(getByRole('button'))

  expect(onSubmit).toHaveBeenCalledTimes(1)
})
