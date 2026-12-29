import { useCallback } from 'react'
import { VirtualActive, VirtualDisabled } from './attribute.css'
import { useActivate } from './useActivate'

interface Props extends React.AriaAttributes {
  disabled?: boolean | undefined
  role?: React.AriaRole | undefined
  tabIndex?: number | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
  onKeyDown?: React.KeyboardEventHandler<HTMLElement> | undefined
  onKeyUp?: React.KeyboardEventHandler<HTMLElement> | undefined
}

export type UseInteractiveProps<P extends Props> = Omit<Omit<Props, keyof P> & P, 'disabled'> & {
  'aria-disabled': boolean | undefined
}

export function useInteractive<P extends Props>(
  props: P
): {
  props: UseInteractiveProps<P>
  disabled: boolean
} {
  const [isActivated, activate] = useActivate()

  const { disabled, ...rest } = props
  const { role, tabIndex, onClick, onClickCapture, onKeyDown, onKeyUp } = props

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
    } satisfies Omit<Props, 'disabled'> as UseInteractiveProps<P>,
    disabled: Boolean(disabled),
  }
}
