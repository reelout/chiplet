'use client'
import { useForm } from '../form/useForm'

export type UseMenuProps = Parameters<typeof useForm>[0] & {
  role?: React.AriaRole | undefined
}

export function useMenu<P extends UseMenuProps>(menu: P) {
  const { defaultValue, value, onChange, ...props } = useForm(menu)

  return {
    props: {
      ...props,
      role: props.role || 'menu',
    },
  }
}
