'use client'
import clsx from 'clsx'
import type { JSX } from 'react'
import { FormContext } from '../../hook/form/context'
import type { OptionValue } from '../../hook/form/useOption'
import { useSelect, type UseSelectProps } from '../../hook/form/useSelect'
import { Button, type ButtonProps } from '../button/Button'
import { buttonAfterClass } from '../button/Button.css'
import { ChevronDown24Regular } from '../icon'
import { Popover, type PopoverProps } from '../popover/Popover'
import { menuListClass } from '../menu/Menu.css'
import { Option } from './Option'

export interface SelectProps<T extends OptionValue, M extends boolean>
  extends
    Omit<ButtonProps, keyof UseSelectProps<T, M>>,
    Omit<UseSelectProps<T, M>, 'ref'>,
    React.RefAttributes<Select> {
  options?: readonly Option<T>[] | undefined
  icon?: JSX.Element | null | undefined
  slot?: {
    button?: ButtonProps | undefined
    popover?: PopoverProps<'ul'> | undefined
    icon?: React.ComponentProps<'svg'> | undefined
  }
}

export interface Select extends Popover<'ul'> {}

export function Select<T extends OptionValue, M extends boolean = false>(props: SelectProps<T, M>) {
  const select = useSelect(props)
  const { slot } = props
  const { icon, ...attrs } = { ...select.button.props, icon: props.icon }

  const after =
    icon !== undefined ? (
      icon
    ) : (
      <ChevronDown24Regular
        {...slot?.icon}
        className={clsx(buttonAfterClass, slot?.icon?.className)}
      />
    )

  return (
    <Popover
      {...select.popover.props}
      elementType='ul'
      className={clsx(menuListClass, select.popover.props.className)}
      anchor={
        <Button {...attrs} variant={attrs.variant ?? 'secondary'}>
          {attrs.children}
          {after}
        </Button>
      }
    >
      <FormContext value={select.context}>
        {select.options?.map(({ label, ...option }, index) => (
          <Option {...option} key={option.key ?? index}>
            {option.children ?? label}
          </Option>
        ))}
      </FormContext>
    </Popover>
  )
}
