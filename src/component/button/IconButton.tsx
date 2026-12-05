import clsx from 'clsx'
import { iconButtonClass } from './Button.css'
import { Button, type ButtonProps } from './Button'

export interface IconButtonProps extends Omit<ButtonProps, 'block'> {}

export function IconButton(props: IconButtonProps) {
  return (
    <Button
      {...props}
      className={clsx([iconButtonClass, props.className])}
      color={props.color ?? 'default'}
      variant={props.variant ?? 'tertiary'}
      size={props.size ?? 'medium'}
      shape={props.shape ?? 'rounded'}
    />
  )
}
