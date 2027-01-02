'use client'
import { useValue } from '../../hook/form/useValue'
import { renderInput, type InputProps, type InputSize, type InputVariant } from './renderInput'

export { type InputProps, type InputSize, type InputVariant }

export function Input(props: InputProps) {
  return renderInput(
    useValue<InputProps>({
      ...props,
      defaultValue: props.defaultValue ?? '',
    })
  )
}
