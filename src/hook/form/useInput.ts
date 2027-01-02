'use client'
import { useValue, type UseValueProps } from './useValue'

export interface UseInputProps extends UseValueProps<string> {
  multiple?: never
}

export function useInput<P extends UseInputProps>(props: P) {
  const valueProps = useValue({
    ...props,
    defaultValue: props.defaultValue ?? '',
  })

  const { multiple: _multiple, ...attrs } = valueProps

  return {
    props: {
      ...attrs,
    },
  }
}
