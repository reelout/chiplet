'use client'
import { useChange } from '../../hook/form/useChange'
import { useClose } from '../../hook/popover/useClose'
import { useInteractive } from '../../hook/accessibility/useInteractive'
import { useKeyboard } from '../../hook/accessibility/keyboard/useKeyboard'
import { useRadio } from '../../hook/form/useRadio'
import { Checkmark24Regular } from '../icon'
import { menuItemIconClass } from './Menu.css'
import { renderMenuItem, type MenuItemProps } from './renderMenuItem'

export interface MenuItemRadioProps extends Omit<MenuItemProps, 'onChange'> {
  name: string
  value: string
  defaultChecked?: boolean | undefined
  checked?: boolean | undefined
  disabled?: boolean | undefined
  onChange?: ((ev: React.MouseEvent<HTMLDivElement>, checked: boolean) => void) | undefined
}

export function MenuItemRadio(props: MenuItemRadioProps) {
  props = useRadio(props)
  props = useChange(props.checked, props)
  props = useClose(props)
  props = useKeyboard(props)
  const interactive = useInteractive(props)

  const { name, value, defaultChecked, checked, onChange, children, ...attrs } = interactive.props

  return renderMenuItem({
    ...attrs,
    role: 'menuitemradio',
    'aria-checked': checked,
    before: <Checkmark24Regular className={menuItemIconClass} />,
    children,
  })
}
