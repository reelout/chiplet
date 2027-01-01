'use client'
import clsx from 'clsx'
import { useMenu } from '../../hook/menu/useMenu'
import { Popover, type PopoverProps } from '../popover/Popover'
import { menuListClass } from './Menu.css'

export interface MenuProps extends PopoverProps<'ul'> {}

export function Menu(props: MenuProps) {
  const menu = useMenu(props)

  return (
    <Popover
      {...menu.props}
      elementType='ul'
      className={clsx(menuListClass, menu.props.className)}
    />
  )
}
