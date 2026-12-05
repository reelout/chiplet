import { Option } from '#component/select/Option'
import { menuItemRecipe } from '#component/menu/Menu.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('merges the slot root class name with the base style', () => {
  const { getByRole } = render(
    <Option value='a' className='root' slot={{ root: { className: 'slot-root' } }}>
      Option A
    </Option>
  )

  expect(getByRole('option')).toHaveClass(menuItemRecipe(), 'slot-root', 'root')
})
