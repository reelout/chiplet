'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useChange } from '../form/useChange'
import { useCheckbox } from '../form/useCheckbox'
import type { MenuItemCheckableProps, UseMenuItemCheckableProps } from './item'

export type UseMenuItemCheckboxProps<P extends MenuItemCheckableProps> =
  UseMenuItemCheckableProps<P>

export function useMenuItemCheckbox<P extends MenuItemCheckableProps>(
  props: P
): {
  props: UseMenuItemCheckboxProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useCheckbox(props)
  props = useChange(props.checked, props)
  props = useKeyboard(props)

  const role = props.role || 'menuitemcheckbox'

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
    } as UseMenuItemCheckboxProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
