'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useChange } from '../form/useChange'
import { useRadio } from '../form/useRadio'
import { useClose } from '../popover/useClose'
import type { MenuItemCheckableProps, UseMenuItemCheckableProps } from './item'

export type UseMenuItemRadioProps<P extends MenuItemCheckableProps> = UseMenuItemCheckableProps<P>

export function useMenuItemRadio<P extends MenuItemCheckableProps>(
  props: P
): {
  props: UseMenuItemRadioProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useRadio(props)
  props = useChange(props.checked, props)
  props = useClose(props)
  props = useKeyboard(props)

  const role = props.role || 'menuitemradio'

  props = { ...props, role }

  const interactive = useInteractive(props)
  const { name, value, defaultChecked, checked, multiple, onChange, ...attrs } = interactive.props

  return {
    props: {
      ...attrs,
      role,
      'aria-checked': checked,
    } satisfies Omit<React.AriaAttributes, 'aria-checked'> & {
      role: React.AriaRole
      'aria-checked': boolean | undefined
    } as UseMenuItemRadioProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
