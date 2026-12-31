'use client'
import type { ChangeCallback } from '../form/useDefault'
import { useForm } from '../form/useForm'
import type { PopoverOptions } from '../popover/usePopover'
import type { ResolvedRole } from './item'

type FormValue = Record<string, unknown>
type DOMValue = string | number | readonly string[]

interface Props
  extends
    Omit<
      React.HTMLAttributes<HTMLElement>,
      keyof PopoverOptions<React.HTMLElementType> | 'defaultValue' | 'onChange' | 'value'
    >,
    Omit<PopoverOptions<React.HTMLElementType>, 'ref'> {
  role?: React.AriaRole | undefined
  ref?: PopoverOptions<React.HTMLElementType>['ref'] | undefined
  defaultValue?: FormValue | DOMValue | undefined
  value?: FormValue | DOMValue | undefined
  onChange?:
    | ChangeCallback<React.SyntheticEvent, FormValue>
    | React.FormEventHandler<HTMLElement>
    | undefined
}

export type UseMenuProps<P extends Props> = Omit<
  P,
  'defaultValue' | 'onChange' | 'role' | 'value'
> & {
  role: ResolvedRole<P, 'menu'>
}

export function useMenu<P extends Props>(menu: P): { props: UseMenuProps<P> } {
  const { defaultValue, value, onChange, ...props } = useForm(menu)

  return {
    props: {
      ...props,
      role: props.role || 'menu',
    } satisfies Omit<Props, 'defaultValue' | 'onChange' | 'role' | 'value'> & {
      role: React.AriaRole
    } as UseMenuProps<P>,
  }
}
