import { MenuItem } from '#component/menu/MenuItem'
import { menuItemRecipe } from '#component/menu/Menu.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('merges the slot root class name with the base style', () => {
  const { getByRole } = render(
    <MenuItem className='root' slot={{ root: { className: 'slot-root' } }}>
      Item
    </MenuItem>
  )

  expect(getByRole('menuitem')).toHaveClass(
    menuItemRecipe({ danger: undefined }),
    'slot-root',
    'root'
  )
})
