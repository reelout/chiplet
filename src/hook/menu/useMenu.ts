'use client'
import { useForm } from '../form/useForm'

type Props = Parameters<typeof useForm>[0] & {
  role?: React.AriaRole | undefined
}

export type UseMenuProps<P extends Props> = Omit<
  P & Omit<Props, keyof P>,
  'defaultValue' | 'onChange' | 'value'
>

export function useMenu<P extends Props>(menu: P): { props: UseMenuProps<P> } {
  const { defaultValue, value, onChange, ...props } = useForm(menu)

  return {
    props: {
      ...props,
      role: props.role || 'menu',
    } satisfies Omit<Props, 'defaultValue' | 'onChange' | 'value'> as UseMenuProps<P>,
  }
}
