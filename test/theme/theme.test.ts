import {
  font,
  theme as exportedTheme,
  themeClass as exportedThemeClass,
  type Theme,
  type Typography,
} from '#theme'
import { component, componentClass } from '#theme/component.css'
import { semantic, semanticClass } from '#theme/semantic.css'
import { theme, themeClass, toThemeStyle } from '#theme/theme'
import { expect, expectTypeOf, test } from 'vitest'

function varName(token: string) {
  return token.slice(4, -1)
}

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
  expect(theme.color).toBe(semantic.color)
  expect(theme.typography).toBe(semantic.typography)
  expect(theme.button).toBe(component.button)
  expect(theme.input).toBe(component.input)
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

test('maps nested overrides to CSS variables', () => {
  const vars = toThemeStyle(theme, {
    color: { foreground: { primary: 'rgb(1, 2, 3)' } },
  })

  expect(vars).toEqual({
    [varName(semantic.color.foreground.primary)]: 'rgb(1, 2, 3)',
  })
})

test('maps nested component tokens to CSS variables', () => {
  const vars = toThemeStyle(theme, {
    button: { primary: { accent: { background: 'rgb(4, 5, 6)' } } },
  })

  expect(vars).toEqual({
    [varName(theme.button.primary.accent.background)]: 'rgb(4, 5, 6)',
  })
})

test('maps top-level component tokens to CSS variables', () => {
  const vars = toThemeStyle(theme, {
    checkbox: { background: 'rgb(7, 8, 9)' },
  })

  expect(vars).toEqual({
    [varName(theme.checkbox.background)]: 'rgb(7, 8, 9)',
  })
})

test('returns no variables for missing or empty overrides', () => {
  expect(toThemeStyle(theme, undefined)).toEqual({})
  expect(toThemeStyle(theme, { color: { foreground: {} } })).toEqual({})
})

test('ignores unknown tokens and non-string overrides', () => {
  const vars = toThemeStyle(theme, {
    color: { foreground: { primary: 123 } },
    unknown: { token: 'rgb(1, 2, 3)' },
  })

  expect(vars).toEqual({})
})

test('ignores self-referential overrides', () => {
  expect(toThemeStyle(theme, theme)).toEqual({})
})
