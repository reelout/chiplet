'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import type { ChangeCallback } from '../form/useDefault'

export interface MenuItemBaseProps extends React.AriaAttributes {
  role?: React.AriaRole | undefined
  disabled?: boolean | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
  onKeyDown?: React.KeyboardEventHandler<HTMLElement> | undefined
  onKeyUp?: React.KeyboardEventHandler<HTMLElement> | undefined
}

export interface MenuItemCheckableProps extends MenuItemBaseProps {
  name?: string | undefined
  value: string | number
  defaultChecked?: boolean | undefined
  checked?: boolean | undefined
  multiple?: boolean | undefined
  onChange?: ChangeCallback<React.SyntheticEvent, boolean> | undefined
}

type ConsumedCheckableProps =
  'checked' | 'defaultChecked' | 'disabled' | 'multiple' | 'name' | 'onChange' | 'value'

export type UseMenuItemCheckableProps<P extends MenuItemCheckableProps> = Omit<
  P & Omit<MenuItemCheckableProps, keyof P>,
  ConsumedCheckableProps
> & {
  role: React.AriaRole
  'aria-checked': boolean | undefined
}

export function useMenuItemCheckable<P extends MenuItemCheckableProps>(
  props: P,
  role: React.AriaRole
): {
  props: UseMenuItemCheckableProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useKeyboard(props)

  const resolvedRole = props.role || role

  props = { ...props, role: resolvedRole }

  const interactive = useInteractive(props)
  const { name, value, defaultChecked, checked, multiple, onChange, ...attrs } = interactive.props

  return {
    props: {
      ...attrs,
      role: resolvedRole,
      'aria-checked': checked,
    } satisfies Omit<React.AriaAttributes, 'aria-checked'> & {
      role: React.AriaRole
      'aria-checked': boolean | undefined
    } as UseMenuItemCheckableProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
