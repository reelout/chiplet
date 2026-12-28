'use client'
import clsx from 'clsx'
import { useLayoutEffect, type JSX } from 'react'
import { FormContext } from '../../hook/form/context'
import { useAutoComplete, type AutoCompleteOptions } from '../../hook/form/useAutoComplete'
import { highlightName } from '../../hook/document/useHighlight.css'
import { ChevronDown24Regular } from '../icon'
import { Input, type InputProps } from '../input/Input'
import { inputAfterClass } from '../input/Input.css'
import { Popover, type PopoverProps } from '../popover/Popover'
import { Option } from './Option'
import { menuListClass } from '../menu/Menu.css'

export interface AutoCompleteProps<T extends string>
  extends
    Omit<InputProps, keyof AutoCompleteOptions<T>>,
    Omit<AutoCompleteOptions<T>, 'ref'>,
    React.RefAttributes<AutoComplete> {
  options?: readonly Option<T>[] | undefined
  icon?: JSX.Element | null | undefined
  slot?: {
    input?: InputProps | undefined
    popover?: PopoverProps<'ul'> | undefined
    icon?: React.ComponentProps<'svg'> | undefined
  }
}

export interface AutoComplete extends Popover<'ul'> {}

export function AutoComplete<T extends string>(props: AutoCompleteProps<T>) {
  const select = useAutoComplete(props)

  useLayoutEffect(() => {
    if (!select.highlight) return

    CSS.highlights.set(highlightName, select.highlight)

    return () => {
      CSS.highlights.delete(highlightName)
    }
  }, [select.highlight])

  return (
    <Popover
      {...select.popover.props}
      elementType='ul'
      className={clsx(menuListClass, select.popover.props.className)}
      anchor={
        <Input
          {...select.input.props}
          after={
            props.icon !== undefined ? (
              props.icon
            ) : (
              <ChevronDown24Regular
                {...props.slot?.icon}
                className={clsx(inputAfterClass, props.slot?.icon?.className)}
              />
            )
          }
        />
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
