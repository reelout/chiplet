'use client'
import type { ChangeCallback } from './useDefault'
import { useGroup } from './useGroup'

export interface UseCheckboxGroupProps extends React.PropsWithChildren, React.AriaAttributes {
  role?: React.AriaRole | undefined
  name?: string | undefined
  defaultValue?: readonly string[] | undefined
  value?: readonly string[] | undefined
  multiple?: boolean | undefined
  disabled?: boolean | undefined
  onChange?: ChangeCallback<React.SyntheticEvent, readonly string[]> | undefined
}

export function useCheckboxGroup<P extends UseCheckboxGroupProps>(props: P) {
  const group = useGroup<readonly string[], P>({
    ...props,
    multiple: true,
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
      role: props.role || 'group',
      children: group.props.children,
    },
  }
}
