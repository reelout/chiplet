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
  const checkedProps = useChecked({
    ...props,
    role: props.role || 'menuitemcheckbox',
    defaultChecked: props.defaultChecked ?? false,
    multiple: true,
  })

  const changeProps = useChange(checkedProps.checked, checkedProps)

  const keyboardProps = useKeyboard(changeProps)

  const interactive = useInteractive(keyboardProps)

  const {
    name: _name,
    value: _value,
    defaultChecked: _defaultChecked,
    checked,
    multiple: _multiple,
    onChange: _onChange,
    ...attrs
  } = interactive.props

  return {
    props: {
      ...attrs,
      'aria-checked': checked,
    },
    checked,
    disabled: interactive.disabled,
  }
}
