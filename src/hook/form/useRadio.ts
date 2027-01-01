'use client'
import { useCallback } from 'react'
import { useChecked, type UseCheckedProps } from './useChecked'

export interface UseRadioProps extends UseCheckedProps<string | number> {
  type?: 'radio' | undefined
}

export function useRadio<P extends UseRadioProps>(props: P) {
  const type = props.type || 'radio'

  const checkedProps = useChecked<P>({
    ...props,
    defaultChecked: props.defaultChecked ?? false,
    multiple: false,
  })

  const {
    multiple: _multiple,
    onChange,
    checked,
    disabled,
    defaultChecked,
    ...attrs
  } = checkedProps

  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    (ev) => {
      onChange?.(ev, ev.currentTarget.checked)
    },
    [onChange]
  )

  return {
    props: {
      ...attrs,
      type,
      defaultChecked,
      checked,
      disabled,
      onChange: handleChange,
    },
    checked,
    disabled: Boolean(disabled),
  }
}
