'use client'
import { useRef } from 'react'
import { type Root, createRoot } from 'react-dom/client'
import { useIsomorphicLayoutEffect } from '../react/useIsomorphicLayoutEffect'
import { useRefObject } from '../react/useRefObject'

export interface UseShadowRootProps
  extends React.RefAttributes<HTMLElement>, React.PropsWithChildren {
  delegatesFocus?: boolean | undefined
}

export function useShadowRoot<P extends UseShadowRootProps>(props: P) {
  const { children, delegatesFocus = false, ...rest } = props
  const { ref } = props
  const hostRef = useRefObject<HTMLElement>(ref)
  const nestedRootRef = useRef<Root | null>(null)

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current

    /* istanbul ignore next */
    if (host === null) {
      return
    }

    const shadowRoot =
      host.shadowRoot ??
      host.attachShadow({
        mode: 'open',
        delegatesFocus,
      })
    const nestedRoot = nestedRootRef.current ?? createRoot(shadowRoot)

    nestedRootRef.current = nestedRoot

    return () => {
      nestedRoot.render(null)
    }
  }, [delegatesFocus, hostRef])

  useIsomorphicLayoutEffect(() => {
    nestedRootRef.current?.render(children)
  })

  return {
    props: {
      ...rest,
      ref: hostRef,
    },
  }
}
