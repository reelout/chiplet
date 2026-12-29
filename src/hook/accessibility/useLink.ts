import { VirtualDisabled } from './attribute.css'

interface Props extends React.AriaAttributes {
  disabled?: boolean | undefined
  href?: string | undefined
  rel?: string | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
}

type UseLinkProps<P extends Props> = Omit<Props, 'disabled' | keyof P> & Omit<P, 'disabled'>

export function useLink<P extends Props>(
  props: P
): {
  props: UseLinkProps<P>
  disabled: boolean
} {
  const { disabled, ...rest } = props
  const { href, rel, tabIndex, onClick, onClickCapture } = props

  return {
    props: {
      ...rest,
      // 'aria-disabled' alone does not stop an 'href' from being activated
      // (Enter, middle click, context menu), so drop the 'href' instead.
      href: disabled ? undefined : href,
      rel: rel || 'noopener noreferrer',
      tabIndex: disabled ? -1 : tabIndex,
      [VirtualDisabled]: disabled,
      onClick: disabled ? undefined : onClick,
      onClickCapture: disabled ? undefined : onClickCapture,
    } satisfies Omit<Props, 'disabled'> as UseLinkProps<P>,
    disabled: Boolean(disabled),
  }
}
