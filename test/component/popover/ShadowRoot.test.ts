import { ShadowRoot } from '#component/popover/ShadowRoot'
import { createElement, createRef } from 'react'
import { expect, test } from 'vitest'
import { renderServer } from '../../support/renderServer'

test('renders only the host element during server-side rendering', () => {
  const ref = createRef<HTMLDivElement>()

  const { result } = renderServer(createElement(ShadowRoot, { id: 'island', ref }, 'Test'))

  expect(result.current).toBe('<div id="island"></div>')
  expect(ref.current).toBeNull()
})
