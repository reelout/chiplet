'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useClose } from '../popover/useClose'

type Props = Omit<Parameters<typeof useClose>[0], 'onClick'> &
  Omit<Parameters<typeof useKeyboard>[0], 'onClick' | 'onKeyDown'> &
  Parameters<typeof useInteractive>[0]

export type UseMenuItemProps<P extends Props> = Omit<P & Omit<Props, keyof P>, 'disabled'>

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
    props: interactive.props satisfies Omit<Props, 'disabled'> as UseMenuItemProps<P>,
    disabled: interactive.disabled,
  }
}
