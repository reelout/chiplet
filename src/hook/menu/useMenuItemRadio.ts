'use client'
import { useChange } from '../form/useChange'
import { useRadio } from '../form/useRadio'
import { useClose } from '../popover/useClose'
import {
  useMenuItemCheckable,
  type MenuItemCheckableProps,
  type UseMenuItemCheckableProps,
} from './item'

export type UseMenuItemRadioProps<P extends MenuItemCheckableProps> = UseMenuItemCheckableProps<
  P,
  'menuitemradio'
>

export function useMenuItemRadio<P extends MenuItemCheckableProps>(
  props: P
): {
  props: UseMenuItemRadioProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useRadio(props)
  props = useChange(props.checked, props)
  props = useClose(props)

  return useMenuItemCheckable(props, 'menuitemradio')
}
