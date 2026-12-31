'use client'
import clsx from 'clsx'
import { useForm } from '../../hook/form/useForm'
import { Popover, type PopoverProps } from '../popover/Popover'
import { menuListClass } from './Menu.css'

export function Menu(props: PopoverProps<'ul'>) {
  return (
    <Popover
      {...useForm(props)}
      elementType='ul'
      className={clsx(menuListClass, props.className)}
      role='menu'
    />
  )
}
