import { globalContainerClass } from '#theme/global.css'
import { semantic } from '#theme/semantic.css'
import { theme } from '#theme/theme'
import { ThemeProvider } from '#theme/ThemeProvider'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderServer } from '../support/renderServer'

test('renders children inside a contents wrapper', () => {
  const { container, getByTestId } = render(
    <ThemeProvider>
      <div data-testid='child'>Content</div>
    </ThemeProvider>
  )

  const wrapper = getByTestId('child').parentElement

  expect(wrapper?.parentElement).toBe(container)
  expect(wrapper?.style.display).toBe('contents')
})

test('forwards div props to the wrapper', () => {
  const { getByTestId } = render(
    <ThemeProvider
      data-testid='provider'
      className='custom'
      style={{ display: 'block', color: 'red' }}
    >
      <div>Content</div>
    </ThemeProvider>
  )

  const wrapper = getByTestId('provider')

  expect(wrapper).toHaveClass('custom')
  expect(wrapper.style.display).toBe('block')
  expect(wrapper.style.color).toBe('red')
})

test('includes the themed wrapper during server-side rendering', () => {
  const { result } = renderServer(
    <ThemeProvider>
      <div>Content</div>
    </ThemeProvider>
  )

  expect(result.current).toContain('Content')
  expect(result.current).toContain(globalContainerClass)
  expect(result.current).toContain('display:contents')
})

function varName(token: string) {
  return token.slice(4, -1)
}

test('applies custom theme overrides on a contents wrapper', () => {
  const foreground = semantic.color.foreground.primary

  const { getByTestId } = render(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <div data-testid='child'>Content</div>
    </ThemeProvider>
  )

  const wrapper = getByTestId('child').parentElement

  expect(wrapper).not.toBeNull()
  expect(wrapper?.style.display).toBe('contents')
  expect(wrapper?.style.getPropertyValue(varName(foreground))).toBe('rgb(1, 2, 3)')
})

test('accepts component tokens from the merged theme', () => {
  const token = theme.button.primary.accent.background

  const { getByTestId } = render(
    <ThemeProvider theme={{ button: { primary: { accent: { background: 'rgb(7, 8, 9)' } } } }}>
      <div data-testid='child'>Content</div>
    </ThemeProvider>
  )

  const wrapper = getByTestId('child').parentElement

  expect(wrapper?.style.getPropertyValue(varName(token))).toBe('rgb(7, 8, 9)')
})

test('merges nested custom theme overrides', () => {
  const foreground = semantic.color.foreground.primary
  const canvas = semantic.color.background.canvas

  const { getByTestId } = render(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <ThemeProvider theme={{ color: { background: { canvas: 'rgb(4, 5, 6)' } } }}>
        <div data-testid='child'>Content</div>
      </ThemeProvider>
    </ThemeProvider>
  )

  const wrapper = getByTestId('child').parentElement

  expect(wrapper?.style.getPropertyValue(varName(foreground))).toBe('rgb(1, 2, 3)')
  expect(wrapper?.style.getPropertyValue(varName(canvas))).toBe('rgb(4, 5, 6)')
})

test('includes custom theme overrides during server-side rendering', () => {
  const foreground = semantic.color.foreground.primary
  const { result } = renderServer(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <div>Content</div>
    </ThemeProvider>
  )

  expect(result.current).toContain('Content')
  expect(result.current).toContain('display:contents')
  expect(result.current).toContain(varName(foreground))
})

test('keeps inherited overrides when a nested provider has no theme', () => {
  const foreground = semantic.color.foreground.primary

  const { getByTestId } = render(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <ThemeProvider>
        <div data-testid='child'>Content</div>
      </ThemeProvider>
    </ThemeProvider>
  )

  const wrapper = getByTestId('child').parentElement

  expect(wrapper?.style.getPropertyValue(varName(foreground))).toBe('rgb(1, 2, 3)')
})
