import { Button } from '#component/button/Button'
import { render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

interface FormProps {
  disabled: boolean
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  onClickCapture?: (event: React.MouseEvent<HTMLFormElement>) => void
}

function Form({ disabled, onSubmit, onClickCapture }: FormProps) {
  return (
    <form onClickCapture={onClickCapture} onSubmit={onSubmit}>
      <input aria-label='Name' name='name' />
      <Button type='submit' disabled={disabled}>
        Submit
      </Button>
    </form>
  )
}

test('blocks implicit submission while disabled even when an ancestor stops propagation', async () => {
  const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault())
  const stopPropagation = vi.fn((event: React.MouseEvent<HTMLFormElement>) =>
    event.stopPropagation()
  )

  const { rerender } = render(
    <Form disabled={true} onClickCapture={stopPropagation} onSubmit={onSubmit} />
  )

  await userEvent.fill(page.getByRole('textbox', { name: 'Name' }), 'value')
  await userEvent.keyboard('{Enter}')

  expect(stopPropagation).not.toHaveBeenCalled()
  expect(onSubmit).not.toHaveBeenCalled()

  rerender(<Form disabled={false} onClickCapture={stopPropagation} onSubmit={onSubmit} />)

  await userEvent.keyboard('{Enter}')

  expect(stopPropagation).toHaveBeenCalledTimes(1)
  expect(onSubmit).toHaveBeenCalledTimes(1)
})

test('submits the form when the enabled button is clicked', async () => {
  const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault())

  render(<Form disabled={false} onSubmit={onSubmit} />)

  await page.getByRole('button', { name: 'Submit' }).click()

  expect(onSubmit).toHaveBeenCalledTimes(1)
})
