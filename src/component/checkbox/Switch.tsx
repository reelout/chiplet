'use client'
import clsx from 'clsx'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { useSwitch } from '../../hook/form/useSwitch'
import { switchInputClass, switchRecipe } from './Switch.css'

export type SwitchSize = 'small' | 'medium' | 'large'

export interface SwitchProps extends Omit<
  React.ComponentProps<'input'>,
  'type' | 'size' | 'value' | 'multiple' | 'onChange' | 'slot'
> {
  size?: SwitchSize | undefined
  value?: string | undefined
  onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> | undefined
  slot?: {
    root?: React.ComponentProps<'div'> | undefined
    input?: React.ComponentProps<'input'> | undefined
  }
}

export function Switch(props: SwitchProps) {
  const control = useSwitch(props)

  const { className, style, size = 'medium', slot, ...attrs } = control.props

  return (
    <div
      {...slot?.root}
      className={clsx(switchRecipe({ size }), slot?.root?.className, className)}
      style={style}
    >
      <input
        {...slot?.input}
        {...attrs}
        className={clsx(switchInputClass, slot?.input?.className)}
      />
    </div>
  )
}
