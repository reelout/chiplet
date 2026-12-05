import { semantic } from '#theme/semantic.css'
import { theme } from '#theme/theme.css'
import { ThemeProvider } from '#theme/ThemeProvider'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('resolves custom theme overrides for descendants', () => {
  const { getByTestId } = render(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <div data-testid='child' style={{ color: semantic.color.foreground.primary }}>
        Content
      </div>
    </ThemeProvider>
  )

  expect(getComputedStyle(getByTestId('child')).color).toBe('rgb(1, 2, 3)')
})

test('nested custom themes override inherited values', () => {
  const { getByTestId } = render(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(4, 5, 6)' } } }}>
        <div data-testid='child' style={{ color: semantic.color.foreground.primary }}>
          Content
        </div>
      </ThemeProvider>
    </ThemeProvider>
  )

  expect(getComputedStyle(getByTestId('child')).color).toBe('rgb(4, 5, 6)')
})

test('semantic overrides flow into component tokens', () => {
  const { getByTestId } = render(
    <ThemeProvider
      theme={{
        color: { action: { accent: { background: { default: 'rgb(1, 2, 3)' } } } },
      }}
    >
      <div
        data-testid='child'
        style={{ backgroundColor: theme.button.primary.accent.background }}
      />
    </ThemeProvider>
  )

  expect(getComputedStyle(getByTestId('child')).backgroundColor).toBe('rgb(1, 2, 3)')
})

test('applies custom component token overrides', () => {
  const { getByTestId } = render(
    <ThemeProvider theme={{ checkbox: { background: 'rgb(4, 5, 6)' } }}>
      <div data-testid='child' style={{ backgroundColor: theme.checkbox.background }} />
    </ThemeProvider>
  )

  expect(getComputedStyle(getByTestId('child')).backgroundColor).toBe('rgb(4, 5, 6)')
})

test('nested providers inherit an explicit color scheme', () => {
  const { getByTestId } = render(
    <ThemeProvider colorScheme='dark'>
      <ThemeProvider>
        <div data-testid='child'>Content</div>
      </ThemeProvider>
    </ThemeProvider>
  )

  const inner = getByTestId('child').parentElement

  if (!inner) throw new Error('ThemeProvider wrapper was not rendered')

  expect(getComputedStyle(inner).colorScheme).toBe('dark')
})
