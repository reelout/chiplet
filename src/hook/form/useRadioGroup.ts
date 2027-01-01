'use client'
import type { ChangeCallback } from './useDefault'
import { useGroup } from './useGroup'

export interface UseRadioGroupProps extends React.PropsWithChildren, React.AriaAttributes {
  role?: React.AriaRole | undefined
  name?: string | undefined
  defaultValue?: string | undefined
  value?: string | undefined
  multiple?: boolean | undefined
  disabled?: boolean | undefined
  onChange?: ChangeCallback<React.SyntheticEvent, string> | undefined
}

export function useRadioGroup<P extends UseRadioGroupProps>(props: P) {
  const group = useGroup<string, P>({
    ...props,
    multiple: false,
  })

  const {
    defaultValue: _defaultValue,
    value: _value,
    multiple: _multiple,
    onChange: _onChange,
    ...attrs
  } = group.props

  return {
    name: group.name,
    value: group.value,
    disabled: group.disabled,
    context: group.context,
    props: {
      ...attrs,
      role: props.role || 'radiogroup',
      children: group.props.children,
    },
  }
}
