'use client'
import clsx from 'clsx'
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
  const option = useOption(props)
  const { slot, className, children, value, ...attrs } = option.props

  return (
    <li
      {...slot?.root}
      {...attrs}
      data-value={value}
      className={clsx(menuItemRecipe(), slot?.root?.className, className)}
    >
      <Checkmark24Regular
        {...slot?.icon}
        className={clsx(menuItemIconClass, slot?.icon?.className)}
      />
      {children}
    </li>
  )
}
