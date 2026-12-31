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

export type UseMenuItemRadioProps<P extends Props> = Omit<
  Omit<Props, keyof P> & P,
  'checked' | 'defaultChecked' | 'disabled' | 'multiple' | 'name' | 'onChange' | 'value'
>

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
  props = {
    ...props,
    role: props.role || 'menuitemradio',
  }

  const interactive = useInteractive(props)
  const { name, value, defaultChecked, checked, multiple, onChange, ...attrs } = interactive.props

  return {
    props: {
      ...attrs,
      'aria-checked': checked,
    } satisfies Omit<React.AriaAttributes, 'aria-checked'> & {
      'aria-checked': boolean | undefined
    } as UseMenuItemRadioProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
