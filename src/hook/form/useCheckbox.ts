'use client'
import { useCallback, useLayoutEffect } from 'react'
import { useRefObject } from '../react/useRefObject'
import { useChecked, type UseCheckedProps } from './useChecked'

export interface UseCheckboxProps
  extends UseCheckedProps<string | number>, React.RefAttributes<HTMLInputElement> {
  type?: 'checkbox' | undefined
  indeterminate?: boolean | undefined
}

export function useCheckbox<P extends UseCheckboxProps>(props: P) {
  const type = props.type || 'checkbox'

  const ref = useRefObject<HTMLInputElement>(props.ref)

  const checkedProps = useChecked<P>({
    ...props,
    defaultChecked: props.defaultChecked ?? false,
    multiple: true,
  })

  const {
    multiple: _multiple,
    indeterminate,
    onChange,
    checked,
    disabled,
    defaultChecked,
    ...attrs
  } = checkedProps

  useLayoutEffect(() => {
    if (ref.current) {
      // When a checkbox has both `indeterminate` and `checked` set to true,
      // only the `indeterminate` state will be activated in Chromium browser.
      // Writing the 'indeterminate' IDL attribute mutates the value returned
      // by the 'current' getter, which the compiler cannot prove mutable.
      // eslint-disable-next-line react-compiler/react-compiler
      ref.current.indeterminate = !ref.current.checked && !!indeterminate
    }
  })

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
      ref,
      onChange: handleChange,
    },
    checked,
    disabled: Boolean(disabled),
  }
}
