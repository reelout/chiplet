'use client'
import { useRef } from 'react'
import { type Root, createRoot } from 'react-dom/client'
import { useIsomorphicLayoutEffect } from '../react/useIsomorphicLayoutEffect'
import { useRefObject } from '../react/useRefObject'

interface Props extends React.RefAttributes<HTMLDivElement>, React.PropsWithChildren {
  delegatesFocus?: boolean | undefined
}

export type UseShadowRootProps<P extends Props> = Omit<
  Omit<Props, keyof P> & P,
  'children' | 'delegatesFocus'
>

export function useShadowRoot<P extends Props>(
  props: P
): {
  props: UseShadowRootProps<P>
} {
  const { children, delegatesFocus = false, ref, ...rest } = props
  const hostRef = useRefObject<HTMLDivElement>(ref)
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
    } satisfies Omit<Props, 'children' | 'delegatesFocus'> as UseShadowRootProps<P>,
  }
}
