import {
  font,
  theme as exportedTheme,
  themeClass as exportedThemeClass,
  type Theme,
  type Typography,
} from '#theme'
import { component, componentClass } from '#theme/component.css'
import { semantic, semanticClass } from '#theme/semantic.css'
import { theme, themeClass } from '#theme/theme.css'
import { expect, expectTypeOf, test } from 'vitest'

test('re-exports the theme and themeClass from the barrel', () => {
  expect(exportedTheme).toBe(theme)
  expect(exportedThemeClass).toBe(themeClass)
})

test('exports the Typography type', () => {
  const typography: Typography = { fontFamily: 'sans-serif' }

  expect(typography.fontFamily).toBe('sans-serif')
})

test('serializes typography to a font shorthand', () => {
  expect(
    font({
      fontFamily: 'sans-serif',
      fontSize: '16px',
      fontStyle: 'normal',
      fontVariant: 'normal',
      fontWeight: '400',
      lineHeight: '24px',
    })
  ).toBe('normal normal 400 16px/24px sans-serif')
})

test('merges the semantic and component tiers', () => {
  expect(themeClass.split(' ').sort()).toEqual([semanticClass, componentClass].sort())
  expect(theme.color).toEqual(semantic.color)
  expect(theme.typography).toEqual(semantic.typography)
  expect(theme.button).toEqual(component.button)
  expect(theme.input).toEqual(component.input)
})

test('matches the documented public type shape', () => {
  expectTypeOf(theme).toMatchTypeOf<{
    color: typeof semantic.color
    typography: typeof semantic.typography
    button: typeof component.button
    input: typeof component.input
  }>()
})

test('accepts partial string token overrides', () => {
  const overrides: Theme = {
    color: { foreground: { primary: 'red' } },
    button: { medium: { radius: '4px' } },
  }

  expect(overrides.color?.foreground?.primary).toBe('red')
})

test('rejects numeric token overrides at the type level', () => {
  // @ts-expect-error token overrides are CSS strings
  const overrides: Theme = { color: { foreground: { primary: 123 } } }

  expect(overrides).toBeDefined()
})
