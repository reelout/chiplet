'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useChange } from '../form/useChange'
import { useRadio } from '../form/useRadio'
import { useClose } from '../popover/useClose'

type InteractiveProps = ReturnType<typeof useInteractive>['props']

interface Props
  extends
    ReturnType<typeof useRadio>,
    Omit<ReturnType<typeof useChange>, 'onClick'>,
    Omit<ReturnType<typeof useClose>, 'onClick'>,
    Omit<ReturnType<typeof useKeyboard>, 'onClick' | 'onKeyDown' | 'value'>,
    InteractiveProps {}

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
    } as UseMenuItemRadioProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
