'use client'
import { useChange } from '../form/useChange'
import { useCheckbox } from '../form/useCheckbox'
import {
  useMenuItemCheckable,
  type MenuItemCheckableProps,
  type UseMenuItemCheckableProps,
} from './item'

export type UseMenuItemCheckboxProps<P extends MenuItemCheckableProps> = UseMenuItemCheckableProps<
  P,
  'menuitemcheckbox'
>

export function useMenuItemCheckbox<P extends MenuItemCheckableProps>(
  props: P
): {
  props: UseMenuItemCheckboxProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useCheckbox(props)
  props = useChange(props.checked, props)

  return useMenuItemCheckable(props, 'menuitemcheckbox')
}
