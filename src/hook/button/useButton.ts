interface Props extends React.AriaAttributes {
  disabled?: boolean | undefined
  type?: 'button' | 'submit' | 'reset' | undefined
}

export type UseButtonProps<P extends Props> = P & Omit<Props, keyof P>

export function useButton<P extends Props>(
  props: P
): {
  props: UseButtonProps<P>
  disabled: boolean
} {
  const { disabled, type } = props

  return {
    props: {
      ...props,
      type: type || 'button',
      disabled,
    } satisfies Props as UseButtonProps<P>,
    disabled: Boolean(disabled),
  }
}
