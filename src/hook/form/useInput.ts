'use client'
import { useValue, type UseValueProps } from './useValue'

export interface UseInputProps extends UseValueProps<string> {
  multiple?: never
}

export function useInput<P extends UseInputProps>(props: P) {
  const valueProps = useValue({
    ...props,
    defaultValue: props.defaultValue ?? ('' as string | undefined),
  })

  const { value, multiple: _multiple, ...attrs } = valueProps

  return {
    props: {
      ...attrs,
      value,
    },
  }
}
