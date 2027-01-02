import { disabledAttr } from './attribute.css'

export interface UseLinkProps extends React.AriaAttributes {
  disabled?: boolean | undefined
  href?: string | undefined
  rel?: string | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<Element> | undefined
  onClickCapture?: React.MouseEventHandler<Element> | undefined
}

export function useLink<P extends UseLinkProps>(props: P) {
  const { href, rel, tabIndex, disabled, ...attrs } = props

  const { onClick, onClickCapture } = props

  return {
    props: {
      ...attrs,
      // 'aria-disabled' alone does not stop an 'href' from being activated
      // (Enter, middle click, context menu), so drop the 'href' instead.
      href: disabled ? undefined : href,
      rel: rel || 'noopener noreferrer',
      tabIndex: disabled ? -1 : tabIndex,
      [disabledAttr]: disabled,
      onClick: disabled ? undefined : onClick,
      onClickCapture: disabled ? undefined : onClickCapture,
    },
    disabled: Boolean(disabled),
  }
}
