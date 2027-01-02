'use client'
import type { Prettify } from '../../util/type/prettify'
import { useKeyboard, type UseKeyboardProps } from '../accessibility/keyboard/useKeyboard'
import { useInteractive, type UseInteractiveProps } from '../accessibility/useInteractive'
import { useChange, type UseChangeProps } from '../form/useChange'
import { useChecked, type UseCheckedProps } from '../form/useChecked'
import { useClose, type UseCloseProps } from '../popover/useClose'

export type UseMenuItemRadioProps = Prettify<
  Omit<UseCheckedProps<string | number>, 'multiple'> &
    UseChangeProps &
    UseCloseProps &
    UseKeyboardProps &
    UseInteractiveProps
>

export function useMenuItemRadio<P extends UseMenuItemRadioProps>(props: P) {
  const checkedProps = useChecked({
    ...props,
    role: props.role || 'menuitemradio',
    defaultChecked: props.defaultChecked ?? false,
    multiple: false,
  })

  const changeProps = useChange(checkedProps.checked, checkedProps)

  const closeProps = useClose(changeProps)

  const keyboardProps = useKeyboard(closeProps)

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
