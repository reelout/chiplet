import { Input } from '#component/input/Input'
import { inputRecipe } from '#component/input/Input.css'
import { FormContext } from '#hook/form/context'
import { render } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { expect, test, vi } from 'vitest'

test('merges the slot root class name with the base style', () => {
  const { getByRole } = render(
    <Input className='root' slot={{ root: { className: 'slot-root' } }} />
  )

  expect(getByRole('textbox').parentElement).toHaveClass(
    inputRecipe({ variant: 'primary', size: 'medium' }),
    'slot-root',
    'root'
  )
})

test('defaults the input value and preserves an explicit multiple prop', () => {
  const { getByRole } = render(<Input multiple={true} />)
  const input = getByRole('textbox')

  expect(input).toHaveValue('')
  expect(input).toHaveAttribute('multiple')
})

test('does not forward multiple from the form context', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'form',
          value: { query: 'initial' },
          multiple: true,
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { getByRole } = render(<Input name='query' />, { wrapper: Wrapper })
  const input = getByRole('textbox')

  expect(input).toHaveValue('initial')
  expect(input).not.toHaveAttribute('multiple')
})
