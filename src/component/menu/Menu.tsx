'use client'
import clsx from 'clsx'
import { useMenu } from '../../hook/menu/useMenu'
import { Popover, type PopoverProps } from '../popover/Popover'
import { menuListClass } from './Menu.css'

export function Menu(props: PopoverProps<'ul'>) {
  const menu = useMenu(props)

  return (
    <Popover
      {...menu.props}
      elementType='ul'
      className={clsx(menuListClass, menu.props.className)}
    />
  )
}
