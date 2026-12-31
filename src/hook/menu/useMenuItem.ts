'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useClose } from '../popover/useClose'

interface Props extends React.AriaAttributes {
  role?: React.AriaRole | undefined
  disabled?: boolean | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
  onKeyDown?: React.KeyboardEventHandler<HTMLElement> | undefined
  onKeyUp?: React.KeyboardEventHandler<HTMLElement> | undefined
}

export type UseMenuItemProps<P extends Props> = Omit<P & Omit<Props, keyof P>, 'disabled'> & {
  role: React.AriaRole
}

export function useMenuItem<P extends Props>(
  props: P
): {
  props: UseMenuItemProps<P>
  disabled: boolean
} {
  props = useClose(props)
  props = useKeyboard(props)

  const role = props.role || 'menuitem'

  props = { ...props, role }

  const interactive = useInteractive(props)

  return {
    props: interactive.props as UseMenuItemProps<P>,
    disabled: interactive.disabled,
  }
}
