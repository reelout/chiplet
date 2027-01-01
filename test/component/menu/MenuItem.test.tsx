import { MenuItem } from '#component/menu/MenuItem'
import { MenuItemCheckbox, type MenuItemCheckboxProps } from '#component/menu/MenuItemCheckbox'
import { MenuItemRadio, type MenuItemRadioProps } from '#component/menu/MenuItemRadio'
import { menuItemIconClass, menuItemRecipe } from '#component/menu/Menu.css'
import { render } from '@testing-library/react'
import { expect, expectTypeOf, test } from 'vitest'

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

test('renders the checkmark icon regardless of a custom before prop', () => {
  expectTypeOf<MenuItemCheckboxProps>().not.toHaveProperty('before')
  expectTypeOf<MenuItemRadioProps>().not.toHaveProperty('before')

  const checkboxProps = {
    name: 'style',
    value: 'bold',
    checked: true,
    before: <span data-testid='checkbox-before' />,
  } as MenuItemCheckboxProps & { before: React.ReactNode }

  const radioProps = {
    name: 'size',
    value: 'medium',
    checked: true,
    before: <span data-testid='radio-before' />,
  } as MenuItemRadioProps & { before: React.ReactNode }

  const { container, getByRole, queryByTestId } = render(
    <>
      <MenuItemCheckbox {...checkboxProps}>Bold</MenuItemCheckbox>
      <MenuItemRadio {...radioProps}>Medium</MenuItemRadio>
    </>
  )

  expect(getByRole('menuitemcheckbox')).toHaveAttribute('aria-checked', 'true')
  expect(getByRole('menuitemradio')).toHaveAttribute('aria-checked', 'true')
  expect(queryByTestId('checkbox-before')).toBeNull()
  expect(queryByTestId('radio-before')).toBeNull()

  const icons = container.querySelectorAll('svg')

  expect(icons).toHaveLength(2)

  for (const icon of icons) {
    expect(icon).toHaveClass(menuItemIconClass)
  }
})
