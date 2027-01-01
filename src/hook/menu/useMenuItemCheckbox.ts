'use client'
import type { Prettify } from '../../util/type/prettify'
import { useKeyboard, type UseKeyboardProps } from '../accessibility/keyboard/useKeyboard'
import { useInteractive, type UseInteractiveProps } from '../accessibility/useInteractive'
import { useChange, type UseChangeProps } from '../form/useChange'
import { useChecked, type UseCheckedProps } from '../form/useChecked'

export type UseMenuItemCheckboxProps = Prettify<
  Omit<UseCheckedProps<string | number>, 'multiple'> &
    UseChangeProps &
    UseKeyboardProps &
    UseInteractiveProps
>

export function useMenuItemCheckbox<P extends UseMenuItemCheckboxProps>(props: P) {
  const role = props.role || 'menuitemcheckbox'

  const roleProps = { ...props, role }

  const checkedProps = useChecked({
    ...roleProps,
    defaultChecked: roleProps.defaultChecked ?? false,
    multiple: true,
  })

  const changeProps = useChange(checkedProps.checked, checkedProps)

  const keyboardProps = useKeyboard(changeProps)

  const interactive = useInteractive(keyboardProps)

  const { name, value, defaultChecked, checked, multiple, onChange, ...attrs } = interactive.props

  return {
    props: {
      ...attrs,
      'aria-checked': checked,
    },
    checked,
    disabled: interactive.disabled,
  }
}
