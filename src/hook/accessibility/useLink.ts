import { VirtualDisabled } from './attribute.css'

interface Props extends React.AriaAttributes {
  disabled?: boolean | undefined
  href?: string | undefined
  rel?: string | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
}

export function useLink<P extends Props>(
  props: P
): {
  props: Omit<P, 'disabled'>
  disabled: boolean
} {
  const { disabled, ...rest } = props
  const { href, rel, tabIndex, onClick, onClickCapture } = rest

  return {
    props: {
      ...rest,
      // 'aria-disabled' alone does not stop an 'href' from being activated
      // (Enter, middle click, context menu), so drop it instead.
      href: disabled ? undefined : href,
      rel: rel || 'noopener noreferrer',
      tabIndex: disabled ? -1 : tabIndex,
      [VirtualDisabled]: disabled,
      onClick: disabled ? undefined : onClick,
      onClickCapture: disabled ? undefined : onClickCapture,
    },
    disabled: Boolean(disabled),
  }
}
