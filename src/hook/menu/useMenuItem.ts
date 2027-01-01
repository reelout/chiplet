'use client'
import type { Prettify } from '../../util/type/prettify'
import { useKeyboard, type UseKeyboardProps } from '../accessibility/keyboard/useKeyboard'
import { useInteractive, type UseInteractiveProps } from '../accessibility/useInteractive'
import { useClose, type UseCloseProps } from '../popover/useClose'

export type UseMenuItemProps = Prettify<UseCloseProps & UseKeyboardProps & UseInteractiveProps>

export function useMenuItem<P extends UseMenuItemProps>(props: P) {
  const role = props.role || 'menuitem'

  const roleProps = { ...props, role }

  const closeProps = useClose(roleProps)

  const keyboardProps = useKeyboard(closeProps)

  const interactive = useInteractive(keyboardProps)

  return {
    props: interactive.props,
    disabled: interactive.disabled,
  }
}
