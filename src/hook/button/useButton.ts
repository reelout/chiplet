export type UseButtonProps = Pick<React.ButtonHTMLAttributes<Element>, 'disabled' | 'type'>

export function useButton<P extends UseButtonProps>(props: P) {
  const { disabled, type } = props

  return {
    props: {
      ...props,
      type: type || 'button',
      disabled,
    },
    disabled: Boolean(disabled),
  }
}
