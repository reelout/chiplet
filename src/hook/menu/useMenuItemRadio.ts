'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useChange } from '../form/useChange'
import { useRadio } from '../form/useRadio'
import { useClose } from '../popover/useClose'

type Props = Parameters<typeof useRadio>[0] &
  Omit<Parameters<typeof useChange>[1], 'onClick'> &
  Omit<Parameters<typeof useClose>[0], 'onClick'> &
  Omit<Parameters<typeof useKeyboard>[0], 'onClick' | 'onKeyDown'> &
  Parameters<typeof useInteractive>[0]

type ConsumedProps =
  'checked' | 'defaultChecked' | 'disabled' | 'multiple' | 'name' | 'onChange' | 'value'

export type UseMenuItemRadioProps<P extends Props> = Omit<P & Omit<Props, keyof P>, ConsumedProps>

export function useMenuItemRadio<P extends Props>(
  props: P
): {
  props: UseMenuItemRadioProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useRadio(props)
  props = useChange(props.checked, props)
  props = useClose(props)
  props = useKeyboard(props)

  const role = props.role || 'menuitemradio'

  props = { ...props, role }

  const interactive = useInteractive(props)
  const { name, value, defaultChecked, checked, multiple, onChange, ...attrs } = interactive.props

  return {
    props: {
      ...attrs,
      role,
      'aria-checked': checked,
    } satisfies Omit<Props, ConsumedProps> as UseMenuItemRadioProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
