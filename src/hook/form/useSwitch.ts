'use client'
import { useCallback } from 'react'
import type { ChangeCallback } from './useDefault'
import { useValue } from './useValue'

export interface UseSwitchProps
  extends React.AriaAttributes, React.RefAttributes<HTMLInputElement> {
  role?: React.AriaRole | undefined
  type?: 'checkbox' | undefined
  name?: string | undefined
  value?: string | undefined
  defaultChecked?: boolean | undefined
  checked?: boolean | undefined
  multiple?: never
  required?: boolean | undefined
  disabled?: boolean | undefined
  onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> | undefined
}

export function useSwitch<P extends UseSwitchProps>(props: P) {
  const valueProps = useValue({
    name: props.name,
    value: props.checked,
    defaultValue: props.defaultChecked ?? false,
    disabled: props.disabled,
    onChange: props.onChange,
  })

  const checkedProps = {
    ...props,
    name: valueProps.name,
    defaultChecked: valueProps.defaultValue,
    checked: valueProps.value,
    disabled: valueProps.disabled,
    onChange: valueProps.onChange,
  }

  const { role, type, multiple: _multiple, disabled, onChange, ...attrs } = checkedProps

  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    (ev) => {
      if (!disabled) {
        onChange?.(ev, ev.currentTarget.checked)
      }
    },
    [disabled, onChange]
  )

  return {
    props: {
      ...attrs,
      role: role || 'switch',
      type: type || 'checkbox',
      disabled,
      onChange: handleChange,
    },
    checked: attrs.checked,
    disabled: Boolean(disabled),
  }
}
