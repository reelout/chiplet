'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useChange } from '../form/useChange'
import type { ChangeCallback } from '../form/useDefault'
import { useRadio } from '../form/useRadio'
import { useClose } from '../popover/useClose'

interface Props extends React.AriaAttributes {
  role?: React.AriaRole | undefined
  name?: string | undefined
  value: string | number
  defaultChecked?: boolean | undefined
  checked?: boolean | undefined
  multiple?: boolean | undefined
  disabled?: boolean | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
  onKeyDown?: React.KeyboardEventHandler<HTMLElement> | undefined
  onKeyUp?: React.KeyboardEventHandler<HTMLElement> | undefined
  onChange?: ChangeCallback<React.SyntheticEvent, boolean> | undefined
}

type ConsumedProps =
  'checked' | 'defaultChecked' | 'disabled' | 'multiple' | 'name' | 'onChange' | 'value'

export type UseMenuItemRadioProps<P extends Props> = Omit<
  P & Omit<Props, keyof P>,
  ConsumedProps
> & {
  role: React.AriaRole
  'aria-checked': boolean | undefined
}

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
    } satisfies Omit<React.AriaAttributes, 'aria-checked'> & {
      role: React.AriaRole
      'aria-checked': boolean | undefined
    } as UseMenuItemRadioProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
