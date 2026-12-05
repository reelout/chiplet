import { Portal } from '#component/popover/Portal'
import { themeClass } from '#theme/theme.css'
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

test('skips a lazy portal container during server-side rendering', () => {
  const { result } = renderServer(
    createElement(
      Portal,
      {
        container: () => {
          throw new Error('The lazy container must not resolve on the server')
        },
      },
      createElement('div', null, 'Test')
    )
  )

  expect(result.current).toBe('')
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
  expect(result.current).toContain(themeClass)
  expect(ref.current).toBeNull()
})
