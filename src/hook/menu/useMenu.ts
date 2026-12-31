'use client'
import { useForm } from '../form/useForm'
import type { PopoverOptions } from '../popover/usePopover'

interface Props<T extends React.HTMLElementType>
  extends PopoverOptions<T>, ReturnType<typeof useForm> {
  role?: React.AriaRole | undefined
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
