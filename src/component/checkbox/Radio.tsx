'use client'
import clsx from 'clsx'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { useRadio } from '../../hook/form/useRadio'
import { RadioChecked, RadioUnchecked } from './icon'
import { radioCheckedIconClass, radioRecipe, radioUncheckedIconClass } from './Checkbox.css'

export type RadioSize = 'small' | 'medium' | 'large'

export interface RadioProps extends Omit<
  React.ComponentProps<'input'>,
  'type' | 'size' | 'onChange' | 'slot'
> {
  size?: RadioSize | undefined
  value: string
  onChange?: ChangeCallback<React.ChangeEvent<HTMLInputElement>, boolean> | undefined
  slot?: {
    root?: React.ComponentProps<'div'> | undefined
    input?: React.ComponentProps<'input'> | undefined
  }
}

export function Radio(props: RadioProps) {
  const radio = useRadio(props)

  const { className, style, size = 'medium', slot, ...attrs } = radio.props

  return (
    <div
      {...slot?.root}
      className={clsx(radioRecipe({ size }), slot?.root?.className, className)}
      style={style}
    >
      <input {...slot?.input} {...attrs} />
      <RadioUnchecked className={radioUncheckedIconClass} />
      <RadioChecked className={radioCheckedIconClass} />
    </div>
  )
}
