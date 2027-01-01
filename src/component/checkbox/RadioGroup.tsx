'use client'
import clsx from 'clsx'
import { useRadioGroup } from '../../hook/form/useRadioGroup'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { radioGroupClass } from './Checkbox.css'

export interface RadioGroupProps extends Omit<React.ComponentProps<'fieldset'>, 'onChange'> {
  name?: string | undefined
  defaultValue?: string | undefined
  value?: string | undefined
  multiple?: never
  disabled?: boolean | undefined
  onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, string> | undefined
}

export function RadioGroup(props: RadioGroupProps) {
  const group = useRadioGroup(props)

  return <fieldset {...group.props} className={clsx(radioGroupClass, group.props.className)} />
}
