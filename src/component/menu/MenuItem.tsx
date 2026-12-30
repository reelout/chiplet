'use client'
import { useClose } from '../../hook/popover/useClose'
import { useInteractive } from '../../hook/accessibility/useInteractive'
import { useKeyboard } from '../../hook/accessibility/keyboard/useKeyboard'
import { renderMenuItem, type MenuItemProps } from './renderMenuItem'

export { type MenuItemProps }

export function MenuItem(props: MenuItemProps) {
  props = useClose(props)
  props = useKeyboard(props)

  const interactive = useInteractive(props)

  return renderMenuItem({
    ...interactive.props,
    role: 'menuitem',
  })
}
