import { createContext } from 'react'
import type { ColorScheme } from './ColorScheme'

/**
 * @internal
 */
export interface ThemeContext {
  className: string
  // Carries the resolved scheme so a nested 'ThemeProvider' without an explicit
  // 'colorScheme' can inherit it; the provider re-applies 'globalContainerClass'
  // (which sets 'light dark'), so CSS inheritance alone would reset the scope.
  colorScheme?: ColorScheme | undefined
  style?: React.CSSProperties | undefined
}

/**
 * @internal
 */
export const ThemeContext = createContext<ThemeContext | null>(null)

ThemeContext.displayName = 'ThemeContext'
