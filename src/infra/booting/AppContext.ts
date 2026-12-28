import { createContext } from 'react'

export interface AppContext {
  lang?: string | undefined
  dir?: 'ltr' | 'rtl' | undefined
  title?: string | undefined
  theme?: 'light' | 'dark' | 'system' | undefined
}

export const AppContext = createContext<AppContext>({})
