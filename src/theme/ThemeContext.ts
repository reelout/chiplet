'use client'
import { createContext } from 'react'
import type { ColorScheme } from './ColorScheme'

/**
 * @internal
 */
export interface ThemeContext {
  className: string
  // Carries the resolved scheme so a nested 'ThemeProvider' without an explicit
  // 'colorScheme' can inherit it, and so 'Portal' can re-apply a concrete
  // 'color-scheme' outside the themed root.
  colorScheme?: ColorScheme | undefined
  style?: React.CSSProperties | undefined
}

/**
 * @internal
 */
export const ThemeContext = createContext<ThemeContext | null>(null)

ThemeContext.displayName = 'ThemeContext'
