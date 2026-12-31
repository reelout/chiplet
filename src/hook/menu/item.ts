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
