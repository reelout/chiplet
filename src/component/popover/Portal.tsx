'use client'
import { use } from 'react'
import { createPortal } from 'react-dom'
import { ThemeContext } from '../../theme/ThemeContext'

export type PortalContainer = Element | DocumentFragment | null

export interface PortalProps extends React.PropsWithChildren {
  container?: PortalContainer | (() => PortalContainer) | undefined
}

export function Portal(props: PortalProps) {
  let { container } = props

  // Portaled content leaves the themed root, so re-establish the active
  // 'ThemeContext' scope around it here rather than in
  // 'usePopover'/'useTooltip'/'useDialog': those hooks only produce props
  // for the positioned element, and merging the scope classes onto that
  // element would compete with the overlay's own surface styles in the
  // cascade. 'className' restores the token variables, the 'color-scheme'
  // modes, and the 'semanticClass' interaction rules; 'style' replays the
  // 'theme' prop overrides from the surrounding provider. Page base styles
  // come from the host root (e.g. '<body>' carrying 'rootClass').
  const scope = use(ThemeContext)

  if (typeof container === 'function') {
    container = typeof document === 'undefined' ? null : container()
  }

  if (!container && typeof document !== 'undefined') {
    container = document.body
  }

  if (!container) {
    return null
  }

  return createPortal(
    scope === null ? (
      props.children
    ) : (
      <div className={scope.className} style={scope.style}>
        {props.children}
      </div>
    ),
    container
  )
}
