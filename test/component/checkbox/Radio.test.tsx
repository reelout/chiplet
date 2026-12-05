import { Radio } from '#component/checkbox/Radio'
import { radioRecipe } from '#component/checkbox/Checkbox.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('merges the slot root class name with the base style', () => {
  const { getByRole } = render(
    <Radio value='a' className='root' slot={{ root: { className: 'slot-root' } }} />
  )

  expect(getByRole('radio').parentElement).toHaveClass(
    radioRecipe({ size: 'medium' }),
    'slot-root',
    'root'
  )
})
