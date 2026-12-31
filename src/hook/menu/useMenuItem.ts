'use client'
import { useInteractive } from '../accessibility/useInteractive'
import { useKeyboard } from '../accessibility/keyboard/useKeyboard'
import { useClose } from '../popover/useClose'

type InteractiveProps = ReturnType<typeof useInteractive>['props']

interface Props
  extends
    Omit<ReturnType<typeof useClose>, 'onClick'>,
    Omit<ReturnType<typeof useKeyboard>, 'onClick' | 'onKeyDown'>,
    InteractiveProps {}

export type UseMenuItemProps<P extends Props> = Omit<P & Omit<Props, keyof P>, 'disabled'>

export function useMenuItem<P extends Props>(
  props: P
): {
  props: UseMenuItemProps<P>
  disabled: boolean
} {
  props = useClose(props)
  props = useKeyboard(props)

  const role = props.role || 'menuitem'

  props = { ...props, role }

  const interactive = useInteractive(props)

  return {
    props: interactive.props as UseMenuItemProps<P>,
    disabled: interactive.disabled,
  }
}
