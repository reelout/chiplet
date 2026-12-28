import { useCallback } from 'react'
import { VirtualActive, VirtualDisabled } from './attribute.css'
import { useActivate } from './useActivate'

type Props = Pick<
  React.ButtonHTMLAttributes<HTMLElement> & React.AriaAttributes,
  'disabled' | 'role' | 'tabIndex' | 'onClick' | 'onClickCapture' | 'onKeyDown' | 'onKeyUp'
>

export function useInteractive<P extends Props>(
  props: P
): {
  props: Omit<P, 'disabled'>
  disabled: boolean
} {
  const [isActivated, activate] = useActivate()

  const { disabled, ...rest } = props
  const { role, tabIndex, onClick, onClickCapture, onKeyDown, onKeyUp } = rest

  const handleKeyDown = useCallback<NonNullable<typeof onKeyDown>>(
    (ev) => {
      onKeyDown?.(ev)

      if (!ev.defaultPrevented && !disabled) {
        activate(ev)
      }
    },
    [activate, disabled, onKeyDown]
  )

  const handleKeyUp = useCallback<NonNullable<typeof onKeyUp>>(
    (ev) => {
      onKeyUp?.(ev)

      if (!ev.defaultPrevented && !disabled) {
        activate(ev)
      }
    },
    [activate, disabled, onKeyUp]
  )

  return {
    props: {
      ...rest,
      role: role || 'button',
      // Can still receive focus even when disabled
      tabIndex: tabIndex ?? (disabled ? -1 : 0),
      [VirtualDisabled]: disabled,
      ...(!disabled && isActivated ? { [VirtualActive]: true } : undefined),
      onClick: disabled ? undefined : onClick,
      onClickCapture: disabled ? undefined : onClickCapture,
      onKeyDown: handleKeyDown,
      onKeyUp: handleKeyUp,
    },
    disabled: Boolean(disabled),
  }
}
