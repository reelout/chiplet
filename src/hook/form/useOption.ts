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
  const checkedProps = useChecked({
    ...props,
    role: props.role || 'option',
    defaultChecked: props.defaultSelected,
    checked: props.selected,
  })

  const {
    defaultChecked: _defaultChecked,
    checked: _checked,
    ...selectedProps
  } = {
    ...checkedProps,
    defaultSelected: checkedProps.defaultChecked,
    selected: checkedProps.checked,
  }

  const changeProps = useChange(selectedProps.selected, selectedProps)

  const closeProps = useClose(changeProps, changeProps.multiple)

  const keyboardProps = useKeyboard(closeProps)

  const interactive = useInteractive(keyboardProps)

  const {
    name: _name,
    defaultSelected: _defaultSelected,
    selected,
    multiple: _multiple,
    onChange: _onChange,
    ...attrs
  } = interactive.props

  return {
    props: {
      ...attrs,
      'aria-selected': selected,
    },
    selected,
    disabled: interactive.disabled,
  }
}
