import { Portal } from '#component/popover/Portal'
import { globalContainerClass } from '#theme/global.css'
import { ThemeProvider } from '#theme/ThemeProvider'
import { createElement, createRef } from 'react'
import { expect, test } from 'vitest'
import { renderServer } from '../../support/renderServer'

test('renders nothing during server-side rendering', () => {
  const ref = createRef<HTMLDivElement>()

  const { result } = renderServer(
    createElement(Portal, null, createElement('div', { ref }, 'Test'))
  )

  expect(result.current).toBe('')
  expect(ref.current).toBeNull()
})

test('omits portaled content during server-side rendering within ThemeProvider', () => {
  const ref = createRef<HTMLDivElement>()

  const { result } = renderServer(
    createElement(
      ThemeProvider,
      null,
      createElement('main', null, 'Test'),
      createElement(Portal, null, createElement('div', { ref }, 'Hidden'))
    )
  )

  expect(result.current).toContain('Test')
  expect(result.current).not.toContain('Hidden')
  expect(result.current).toContain(globalContainerClass)
  expect(ref.current).toBeNull()
})
