import { Checkbox } from '#component/checkbox/Checkbox'
import { checkboxRecipe } from '#component/checkbox/Checkbox.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('merges the slot root class name with the base style', () => {
  const { getByRole } = render(
    <Checkbox value='a' className='root' slot={{ root: { className: 'slot-root' } }} />
  )

  expect(getByRole('checkbox').parentElement).toHaveClass(
    checkboxRecipe({ size: 'medium' }),
    'slot-root',
    'root'
  )
})
