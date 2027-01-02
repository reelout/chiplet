export type UseButtonProps = Pick<React.ButtonHTMLAttributes<Element>, 'disabled' | 'type'>

export function useButton<P extends UseButtonProps>(props: P) {
  return {
    props: {
      ...props,
      type: props.type || 'button',
      disabled: props.disabled,
    },
    disabled: Boolean(props.disabled),
  }
}
