import clsx from 'clsx'
import { use, useMemo } from 'react'
import type { ColorScheme } from './ColorScheme'
import { ThemeContext } from './ThemeContext'
import {
  darkColorSchemeClass,
  darkLightColorSchemeClass,
  globalContainerClass,
  lightColorSchemeClass,
  lightDarkColorSchemeClass,
} from './global.css'
import { theme, themeClass, toThemeStyle, type Theme } from './theme'

export interface ThemeProviderProps extends React.ComponentProps<'div'> {
  colorScheme?: ColorScheme | undefined
  theme?: Theme | undefined
}

export function ThemeProvider(props: ThemeProviderProps) {
  const { colorScheme: requestedColorScheme, theme: themeOverrides, ...attrs } = props
  const parent = use(ThemeContext)
  // 'colorScheme' is inherited as a semantic value because the provider
  // re-applies 'globalContainerClass', which sets 'light dark' and would
  // otherwise reset the inner scope.
  const colorScheme = requestedColorScheme ?? parent?.colorScheme ?? 'auto'

  const className = useMemo(() => {
    return clsx(
      themeClass,
      globalContainerClass,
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
    () => ({ ...parent?.style, ...toThemeStyle(theme, themeOverrides) }),
    [parent?.style, themeOverrides]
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
        style={{ display: 'contents', ...style, ...attrs.style }}
      />
    </ThemeContext>
  )
}
