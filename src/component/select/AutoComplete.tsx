'use client'
import clsx from 'clsx'
import { useLayoutEffect, type JSX } from 'react'
import { FormContext } from '../../hook/form/context'
import { useAutoComplete, type UseAutoCompleteProps } from '../../hook/form/useAutoComplete'
import { highlightName } from '../../hook/document/useHighlight.css'
import { ChevronDown24Regular } from '../icon'
import { Input, type InputProps } from '../input/Input'
import { inputAfterClass } from '../input/Input.css'
import { Popover, type PopoverProps } from '../popover/Popover'
import { Option } from './Option'
import { menuListClass } from '../menu/Menu.css'

export interface AutoCompleteProps<T extends string>
  extends
    Omit<InputProps, keyof UseAutoCompleteProps<T>>,
    Omit<UseAutoCompleteProps<T>, 'ref'>,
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

  const { slot } = props
  const { icon, ...attrs } = { ...select.input.props, icon: props.icon }

  const after =
    icon !== undefined ? (
      icon
    ) : attrs.after !== undefined ? (
      attrs.after
    ) : (
      <ChevronDown24Regular
        {...slot?.icon}
        className={clsx(inputAfterClass, slot?.icon?.className)}
      />
    )

  return (
    <Popover
      {...select.popover.props}
      elementType='ul'
      className={clsx(menuListClass, select.popover.props.className)}
      anchor={<Input {...attrs} after={after} />}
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
