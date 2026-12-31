'use client'
import { useForm } from '../form/useForm'

interface Props extends ReturnType<typeof useForm> {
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
    } as UseMenuProps<P>,
  }
}
