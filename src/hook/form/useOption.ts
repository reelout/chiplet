'use client'
import type { Prettify } from '../../util/type/prettify'
import { useKeyboard, type UseKeyboardProps } from '../accessibility/keyboard/useKeyboard'
import { useInteractive, type UseInteractiveProps } from '../accessibility/useInteractive'
import { useClose, type UseCloseProps } from '../popover/useClose'
import { useChange, type UseChangeProps } from './useChange'
import { useChecked, type UseCheckedProps } from './useChecked'

export type OptionValue = string | number

export type UseOptionProps = Prettify<
  {
    defaultSelected?: boolean | undefined
    selected?: boolean | undefined
  } & Omit<UseCheckedProps<OptionValue>, 'defaultChecked' | 'checked'> &
    UseChangeProps &
    UseCloseProps &
    UseKeyboardProps &
    UseInteractiveProps
>

export function useOption<P extends UseOptionProps>(props: P) {
  const role = props.role || 'option'

  const roleProps = { ...props, role }

  const checkedProps = useChecked({
    ...roleProps,
    defaultChecked: roleProps.defaultSelected,
    checked: roleProps.selected,
  })

  const changeProps = useChange(checkedProps.checked, checkedProps)

  const closeProps = useClose(changeProps, changeProps.multiple)

  const keyboardProps = useKeyboard(closeProps)

  const interactive = useInteractive(keyboardProps)

  const {
    name: _name,
    value,
    defaultChecked: _defaultChecked,
    checked,
    defaultSelected: _defaultSelected,
    selected: _selected,
    multiple: _multiple,
    onChange: _onChange,
    ...attrs
  } = interactive.props

  return {
    props: {
      ...attrs,
      value,
      'aria-selected': checked,
    },
    selected: checked,
    disabled: interactive.disabled,
  }
}
