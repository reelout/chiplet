'use client'
import { useMenuItemCheckbox } from '../../hook/menu/useMenuItemCheckbox'
import { Checkmark24Regular } from '../icon'
import { menuItemIconClass } from './Menu.css'
import { renderMenuItem, type MenuItemProps } from './renderMenuItem'

export interface MenuItemCheckboxProps extends Omit<MenuItemProps, 'onChange'> {
  name: string
  value: string
  defaultChecked?: boolean | undefined
  checked?: boolean | undefined
  disabled?: boolean | undefined
  onChange?: ((ev: React.MouseEvent<HTMLDivElement>, checked: boolean) => void) | undefined
}

export function MenuItemCheckbox(props: MenuItemCheckboxProps) {
  const item = useMenuItemCheckbox(props)

  return renderMenuItem({
    ...item.props,
    before: item.props.before ?? <Checkmark24Regular className={menuItemIconClass} />,
  })
}
