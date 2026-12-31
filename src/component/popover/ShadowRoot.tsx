'use client'
import { useShadowRoot } from '../../hook/popover/useShadowRoot'

export interface ShadowRootProps extends React.ComponentProps<'div'> {
  delegatesFocus?: boolean | undefined
}

export function ShadowRoot(props: ShadowRootProps) {
  const shadowRoot = useShadowRoot(props)

  return <div {...shadowRoot.props} />
}
