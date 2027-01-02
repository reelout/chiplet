'use client'
import { useCallback } from 'react'
import { useChecked, type UseCheckedProps } from './useChecked'

export interface UseRadioProps extends UseCheckedProps<string | number> {
  type?: 'radio' | undefined
}

export function useRadio<P extends UseRadioProps>(props: P) {
  const checkedProps = useChecked({
    ...props,
    defaultChecked: props.defaultChecked ?? false,
    multiple: false,
  })

  const { type, checked, multiple: _multiple, onChange, ...attrs } = checkedProps

  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    (ev) => {
      onChange?.(ev, ev.currentTarget.checked)
    },
    [onChange]
  )

  return {
    props: {
      ...attrs,
      type: type || 'radio',
      checked,
      onChange: handleChange,
    },
    checked,
    disabled: Boolean(attrs.disabled),
  }
}
