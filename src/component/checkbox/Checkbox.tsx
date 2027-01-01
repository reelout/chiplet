'use client'
import clsx from 'clsx'
import { useCheckbox } from '../../hook/form/useCheckbox'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { CheckboxChecked, CheckboxIndeterminate, CheckboxUnchecked } from './icon'
import {
  checkboxCheckedIconClass,
  checkboxIndeterminateIconClass,
  checkboxRecipe,
  checkboxUncheckedIconClass,
} from './Checkbox.css'

export type CheckboxSize = 'small' | 'medium' | 'large'

export interface CheckboxProps extends Omit<
  React.ComponentProps<'input'>,
  'type' | 'size' | 'onChange' | 'slot'
> {
  size?: CheckboxSize | undefined
  value: string
  indeterminate?: boolean | undefined
  onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> | undefined
  slot?: {
    root?: React.ComponentProps<'div'> | undefined
    input?: React.ComponentProps<'input'> | undefined
  }
}

export function Checkbox(props: CheckboxProps) {
  const checkbox = useCheckbox(props)

  const { className, style, size = 'medium', slot, ...attrs } = checkbox.props

  return (
    <div
      {...slot?.root}
      className={clsx(checkboxRecipe({ size }), slot?.root?.className, className)}
      style={style}
    >
      <input {...slot?.input} {...attrs} />
      <CheckboxUnchecked className={checkboxUncheckedIconClass} />
      <CheckboxIndeterminate className={checkboxIndeterminateIconClass} />
      <CheckboxChecked className={checkboxCheckedIconClass} />
    </div>
  )
}
