'use client'
import { useForm } from '../form/useForm'
import type { PopoverOptions } from '../popover/usePopover'

interface Props
  extends
    Omit<React.HTMLAttributes<HTMLElement>, keyof PopoverOptions<React.HTMLElementType>>,
    Omit<PopoverOptions<React.HTMLElementType>, 'ref'> {
  role?: React.AriaRole | undefined
}

export type UseMenuProps<P extends Props> = Omit<P, 'role'> & {
  role: React.AriaRole
}

export function useMenu<P extends Props>(props: P): { props: UseMenuProps<P> } {
  props = useForm(props)

  return {
    props: {
      ...props,
      role: props.role || 'menu',
    } satisfies Omit<Props, 'role'> & { role: React.AriaRole } as UseMenuProps<P>,
  }
}
