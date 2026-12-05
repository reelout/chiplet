import { Input } from '#component/input/Input'
import { inputRecipe } from '#component/input/Input.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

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
