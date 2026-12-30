'use client'
import clsx from 'clsx'
import { use, useMemo } from 'react'
import type { ColorScheme } from './ColorScheme'
import { ThemeContext } from './ThemeContext'
import {
  darkColorSchemeClass,
  darkLightColorSchemeClass,
  lightColorSchemeClass,
  lightDarkColorSchemeClass,
} from './global.css'
import { theme, themeClass, type Theme } from './theme.css'

export interface ThemeProviderProps extends React.ComponentProps<'div'> {
  colorScheme?: ColorScheme | undefined
  theme?: Theme | undefined
}

export function ThemeProvider(props: ThemeProviderProps) {
  const { colorScheme: _colorScheme, theme: _theme, ...attrs } = props

  const parent = use(ThemeContext)

  // 'colorScheme' is inherited as a semantic value so a nested provider without
  // an explicit 'colorScheme' does not reset the scope to 'auto'.
  const colorScheme = _colorScheme ?? parent?.colorScheme ?? 'auto'

  const className = useMemo(() => {
    return clsx(
      themeClass,
      (() => {
        switch (colorScheme) {
          case 'light':
            return lightColorSchemeClass
          case 'dark':
            return darkColorSchemeClass
          case 'dark light':
            return darkLightColorSchemeClass
          case 'light dark':
            return lightDarkColorSchemeClass
          case 'auto':
            return lightDarkColorSchemeClass
        }
      })()
    )
  }, [colorScheme])

  const style = useMemo(
    () => ({ ...parent?.style, ...toThemeStyle(theme, props.theme) }),
    [parent?.style, props.theme]
  )

  const context = useMemo(
    () => ({ className, colorScheme, style }),
    [className, colorScheme, style]
  )

  return (
    <ThemeContext value={context}>
      <div
        {...attrs}
        className={clsx(context.className, attrs.className)}
        style={{ ...style, ...attrs.style }}
      />
    </ThemeContext>
  )
}

function toThemeStyle(contract: object, custom: object | undefined): Record<string, string> {
  const vars: Record<string, string> = {}

  if (custom) {
    collectVars(contract, custom, vars)
  }

  return vars
}

function collectVars(contract: object, custom: object, vars: Record<string, string>): void {
  for (const [key, value] of Object.entries(custom)) {
    if (value !== undefined && value !== null) {
      const token = (contract as Record<string, unknown>)[key]

      if (typeof value === 'object') {
        if (typeof token === 'object' && token !== null) {
          collectVars(token, value, vars)
        }
      } else if (typeof value === 'string' && typeof token === 'string' && value !== token) {
        const name = /^var\((--[^)]+)\)$/.exec(token)?.[1]

        if (name) {
          vars[name] = value
        }
      }
    }
  }
}
