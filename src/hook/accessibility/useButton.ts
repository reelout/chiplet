import { preventDefault } from '../../util/document/event'
import { VirtualDisabled } from './attribute.css'

interface Props extends React.AriaAttributes {
  disabled?: boolean | undefined
  tabIndex?: number | undefined
  type?: 'button' | 'submit' | 'reset' | undefined
  onClick?: React.MouseEventHandler<HTMLElement> | undefined
  onClickCapture?: React.MouseEventHandler<HTMLElement> | undefined
}

export function useButton<P extends Props>(
  props: P
): {
  props: Omit<P, 'disabled'>
  disabled: boolean
} {
  const { disabled, ...rest } = props
  const { tabIndex, type, onClick, onClickCapture } = rest

  return {
    props: {
      ...rest,
      type: type || 'button',
      tabIndex: disabled ? -1 : tabIndex,
      [VirtualDisabled]: disabled,
      onClick: disabled ? preventDefault : onClick,
      onClickCapture: disabled ? undefined : onClickCapture,
    },
    disabled: Boolean(disabled),
  }
}
