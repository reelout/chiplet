'use client'
import { useCallback } from 'react'
import { activeAttr, disabledAttr } from './attribute.css'
import { useActivate } from './useActivate'

export interface UseInteractiveProps extends React.AriaAttributes {
  disabled?: boolean | undefined
  role?: React.AriaRole | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<Element> | undefined
  onClickCapture?: React.MouseEventHandler<Element> | undefined
  onKeyDown?: React.KeyboardEventHandler<Element> | undefined
  onKeyUp?: React.KeyboardEventHandler<Element> | undefined
}

export function useInteractive<P extends UseInteractiveProps>(props: P) {
  const [isActivated, activate] = useActivate()

  const { role, tabIndex, disabled, ...attrs } = props

  const { onClick, onClickCapture, onKeyDown, onKeyUp } = props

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
      ...attrs,
      role: role || 'button',
      // Can still receive focus even when disabled
      tabIndex: tabIndex ?? (disabled ? -1 : 0),
      [disabledAttr]: disabled,
      ...(!disabled && isActivated ? { [activeAttr]: true } : undefined),
      onClick: disabled ? undefined : onClick,
      onClickCapture: disabled ? undefined : onClickCapture,
      onKeyDown: handleKeyDown,
      onKeyUp: handleKeyUp,
    },
    disabled: Boolean(disabled),
  }
}
