'use client'
import { useInput } from '../../hook/form/useInput'
import { renderInput, type InputProps, type InputSize, type InputVariant } from './renderInput'

export { type InputProps, type InputSize, type InputVariant }

export function Input(props: InputProps) {
  const input = useInput(props)

  return renderInput(input.props)
}
