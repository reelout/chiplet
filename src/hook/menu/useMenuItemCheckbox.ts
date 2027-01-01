'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useChange } from '../form/useChange'
import { useCheckbox } from '../form/useCheckbox'

type Props = Parameters<typeof useCheckbox>[0] &
  Omit<Parameters<typeof useChange>[1], 'onClick'> &
  Omit<Parameters<typeof useKeyboard>[0], 'onClick' | 'onKeyDown'> &
  Parameters<typeof useInteractive>[0]

type ConsumedProps =
  'checked' | 'defaultChecked' | 'disabled' | 'multiple' | 'name' | 'onChange' | 'value'

export type UseMenuItemCheckboxProps<P extends Props> = Omit<
  P & Omit<Props, keyof P>,
  ConsumedProps
>

export function useMenuItemCheckbox<P extends Props>(
  props: P
): {
  props: UseMenuItemCheckboxProps<P>
  checked: boolean | undefined
  disabled: boolean
} {
  props = useCheckbox(props)
  props = useChange(props.checked, props)
  props = useKeyboard(props)

  const role = props.role || 'menuitemcheckbox'

  props = { ...props, role }

  const interactive = useInteractive(props)
  const { name, value, defaultChecked, checked, multiple, onChange, ...attrs } = interactive.props

  return {
    props: {
      ...attrs,
      role,
      'aria-checked': checked,
    } satisfies Omit<Props, ConsumedProps> as UseMenuItemCheckboxProps<P>,
    checked,
    disabled: interactive.disabled,
  }
}
