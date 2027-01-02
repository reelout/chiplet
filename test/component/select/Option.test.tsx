import { Option } from '#component/select/Option'
import { menuItemRecipe } from '#component/menu/Menu.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('merges root classes, exposes data-value, and omits the value attribute', () => {
  const { getByRole } = render(
    <Option value='a' className='root' slot={{ root: { className: 'slot-root' } }}>
      Option A
    </Option>
  )

  const option = getByRole('option')

  expect(option).toHaveClass(menuItemRecipe(), 'slot-root', 'root')
  expect(option).toHaveAttribute('data-value', 'a')
  expect(option).not.toHaveAttribute('value')
})
