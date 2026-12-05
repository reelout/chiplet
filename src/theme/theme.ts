import clsx from 'clsx'
import { component, componentClass } from './component.css'
import { semantic, semanticClass } from './semantic.css'

type Widen<T> = T extends string ? string : { -readonly [K in keyof T]?: Widen<T[K]> }

export type Theme = Widen<typeof theme>

export const themeClass = clsx(semanticClass, componentClass)

export const theme = { ...semantic, ...component } as const

function collectVars(source: object, contract: object, vars: Record<string, string>): void {
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined || value === null) {
      continue
    }

    const token = (contract as Record<string, unknown>)[key]

    if (typeof value === 'object') {
      if (typeof token === 'object' && token !== null) {
        collectVars(value, token, vars)
      }
      continue
    }

    if (typeof value !== 'string' || typeof token !== 'string' || value === token) {
      continue
    }

    const name = /^var\((--[^)]+)\)$/.exec(token)?.[1]

    if (name) {
      vars[name] = value
    }
  }
}

export function toThemeStyle(
  contract: object,
  overrides: object | undefined
): Record<string, string> {
  const vars: Record<string, string> = {}

  if (overrides) {
    collectVars(overrides, contract, vars)
  }

  return vars
}
