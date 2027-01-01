'use client'
import { useMenuItem } from '../../hook/menu/useMenuItem'
import { renderMenuItem, type MenuItemProps } from './renderMenuItem'

export { type MenuItemProps }

export function MenuItem(props: MenuItemProps) {
  const item = useMenuItem(props)

  return renderMenuItem(item.props)
}
