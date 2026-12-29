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

test('leaves disabled, tabIndex and aria-disabled unset when disabled is undefined', () => {
  const { getByRole } = render(<Button disabled={undefined} />)

  const button = getByRole('button')

  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(button).not.toHaveAttribute('disabled')
  expect(button).not.toHaveAttribute('tabIndex')
  expect(button).not.toHaveAttribute('aria-disabled')
})

test('uses the native disabled state instead of aria-disabled', () => {
  const { getByRole } = render(<Button disabled={true} />)

  const button = getByRole('button')

  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(button).toHaveAttribute('disabled')
  expect(button).not.toHaveAttribute('aria-disabled')
  expect(button).not.toHaveAttribute('tabIndex')
})

test('passes a consumer-supplied aria-disabled through', () => {
  const { getByRole } = render(<Button aria-disabled={true} />)

  const button = getByRole('button')

  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(button).toHaveAttribute('aria-disabled', 'true')
  expect(button).not.toHaveAttribute('disabled')
  expect(button).not.toHaveAttribute('tabIndex')
})

test('toggles the native disabled attribute', () => {
  const { getByRole, rerender } = render(<Button disabled={true} />)

  expect(getByRole('button')).toHaveAttribute('disabled')

  rerender(<Button disabled={false} />)

  expect(getByRole('button')).not.toHaveAttribute('disabled')

  rerender(<Button disabled={true} />)

  expect(getByRole('button')).toHaveAttribute('disabled')
})

test('cannot be focused while disabled', () => {
  const { getByRole, rerender } = render(<Button disabled={true} />)

  const button = getByRole('button')

  button.focus()

  expect(button).not.toHaveFocus()

  rerender(<Button disabled={false} />)

  button.focus()

  expect(button).toHaveFocus()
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

test('does not submit while disabled even when an ancestor capture handler stops propagation', () => {
  const onClick = vi.fn()
  const onSubmit = vi.fn((ev: React.FormEvent<HTMLFormElement>) => ev.preventDefault())
  const stopPropagation = vi.fn((ev: React.MouseEvent<HTMLFormElement>) => ev.stopPropagation())

  const { getByRole } = render(
    <form onClickCapture={stopPropagation} onSubmit={onSubmit}>
      <Button type='submit' disabled={true} onClick={onClick}>
        Submit
      </Button>
    </form>
  )

  fireEvent.click(getByRole('button'))

  expect(stopPropagation).toHaveBeenCalledTimes(1)
  expect(onClick).not.toHaveBeenCalled()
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
