'use client'
import clsx from 'clsx'
import { useCheckboxGroup } from '../../hook/form/useCheckboxGroup'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { checkboxGroupClass } from './Checkbox.css'

export interface CheckboxGroupProps extends Omit<React.ComponentProps<'fieldset'>, 'onChange'> {
  name?: string | undefined
  defaultValue?: readonly string[] | undefined
  value?: readonly string[] | undefined
  multiple?: never
  disabled?: boolean | undefined
  onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, readonly string[]> | undefined
}

export function CheckboxGroup(props: CheckboxGroupProps) {
  const group = useCheckboxGroup(props)

  return <fieldset {...group.props} className={clsx(checkboxGroupClass, group.props.className)} />
}
