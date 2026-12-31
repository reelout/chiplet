'use client'
import { useChange } from '../../hook/form/useChange'
import { useCheckbox } from '../../hook/form/useCheckbox'
import { useInteractive } from '../../hook/accessibility/useInteractive'
import { useKeyboard } from '../../hook/accessibility/keyboard/useKeyboard'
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
  props = useCheckbox(props)
  props = useChange(props.checked, props)
  props = useKeyboard(props)
  const interactive = useInteractive(props)

  const { name, value, defaultChecked, checked, onChange, children, ...attrs } = interactive.props

  return renderMenuItem({
    ...attrs,
    role: 'menuitemcheckbox',
    'aria-checked': checked,
    before: <Checkmark24Regular className={menuItemIconClass} />,
    children,
  })
}
