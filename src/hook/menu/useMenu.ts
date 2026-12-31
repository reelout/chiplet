'use client'
import type { ChangeCallback } from '../form/useDefault'
import { useForm } from '../form/useForm'
import type { PopoverOptions } from '../popover/usePopover'

type FormValue = Record<string, unknown>
type DOMValue = string | number | readonly string[]

interface Props<T extends React.HTMLElementType> extends PopoverOptions<T> {
  defaultValue?: FormValue | DOMValue | undefined
  value?: FormValue | DOMValue | undefined
  onChange?: ChangeCallback<React.SyntheticEvent, FormValue> | undefined
}

export type UseMenuProps<P extends Props<React.HTMLElementType>> = Omit<
  P,
  'defaultValue' | 'onChange' | 'value'
>

export function useMenu<P extends Props<React.HTMLElementType>>(
  menu: P
): {
  props: UseMenuProps<P>
} {
  const { defaultValue, value, onChange, ...props } = useForm(menu)

  return {
    props: {
      ...props,
      role: props.role || 'menu',
    } as UseMenuProps<P>,
  }
}
