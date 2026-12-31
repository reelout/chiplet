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

export type ResolvedRole<
  P extends { role?: React.AriaRole | undefined },
  R extends React.AriaRole,
> = 'role' extends keyof P
  ? [NonNullable<P['role']>] extends [never]
    ? R
    : NonNullable<P['role']>
  : R

type ConsumedCheckableProps =
  'checked' | 'defaultChecked' | 'disabled' | 'multiple' | 'name' | 'onChange' | 'value'

export type UseMenuItemCheckableProps<
  P extends MenuItemCheckableProps,
  R extends React.AriaRole,
> = Omit<Omit<MenuItemCheckableProps, keyof P> & P, ConsumedCheckableProps> & {
  role: ResolvedRole<P, R>
  'aria-checked': boolean | undefined
}

export function useMenuItemCheckable<P extends MenuItemCheckableProps, R extends React.AriaRole>(
  props: P,
  role: R
): {
  props: UseMenuItemCheckableProps<P, R>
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
    } as UseMenuItemCheckableProps<P, R>,
    checked,
    disabled: interactive.disabled,
  }
}
