'use client'
import clsx from 'clsx'
import { useChange } from '../../hook/form/useChange'
import { useClose } from '../../hook/popover/useClose'
import { useInteractive } from '../../hook/accessibility/useInteractive'
import { useKeyboard } from '../../hook/accessibility/keyboard/useKeyboard'
import { useOption, type OptionValue } from '../../hook/form/useOption'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { Checkmark24Regular } from '../icon'
import { menuItemIconClass, menuItemRecipe } from '../menu/Menu.css'

export interface OptionProps<T extends OptionValue> extends Omit<
  React.ComponentProps<'li'>,
  'onChange' | 'slot'
> {
  name?: never
  value: T
  defaultChecked?: never
  checked?: never
  defaultSelected?: never
  selected?: never
  multiple?: never
  disabled?: boolean | undefined
  onChange?: ChangeCallback<React.MouseEvent<HTMLLIElement>, boolean> | undefined
  slot?: {
    root?: React.ComponentProps<'li'> | undefined
    icon?: React.ComponentProps<'svg'> | undefined
  }
}

export interface Option<T extends OptionValue> extends OptionProps<T> {
  value: T
  label: string
}

export function Option<T extends OptionValue>(props: OptionProps<T>) {
  props = useOption(props)
  props = useChange(props.selected, props)
  props = useClose(props, props.multiple)
  props = useKeyboard(props)

  const interactive = useInteractive(props)

  const {
    name,
    value,
    defaultChecked,
    checked,
    defaultSelected,
    selected,
    multiple,
    onChange,
    slot,
    ...attrs
  } = interactive.props

  return (
    <li
      {...slot?.root}
      {...attrs}
      className={clsx(menuItemRecipe(), slot?.root?.className, attrs.className)}
      role='option'
      value={value}
      aria-selected={selected}
    >
      <Checkmark24Regular
        {...slot?.icon}
        className={clsx(menuItemIconClass, slot?.icon?.className)}
      />
      {attrs.children}
    </li>
  )
}
