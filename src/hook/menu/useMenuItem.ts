'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useClose } from '../popover/useClose'
import type { MenuItemBaseProps, ResolvedRole } from './item'

export type UseMenuItemProps<P extends MenuItemBaseProps> = Omit<
  Omit<MenuItemBaseProps, keyof P> & P,
  'disabled'
> & {
  role: ResolvedRole<P, 'menuitem'>
}

export function useMenuItem<P extends MenuItemBaseProps>(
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
