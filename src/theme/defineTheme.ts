import { kebabCase, type KebabCase } from '../util/string/kebabCase'
import type { Prettify } from '../util/type/prettify'

export function defineTheme<T extends object>(source: T) {
  function traverse(source: object, prefix = '') {
    const theme: Record<string, unknown> = {}
    const declaration: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(source)) {
      const variable = kebabCase(`${prefix && `${prefix}-`}${key}`)

      if (typeof value === 'object' && value !== null) {
        const nested = traverse(value, variable)

        theme[key] = nested[0]
        Object.assign(declaration, nested[1])
      } else {
        theme[key] = `var(--${variable})`
        declaration[`--${variable}`] = value
      }
    }

    return [theme, declaration] as const
  }

  const [theme, declaration] = traverse(source)

  Object.defineProperty(theme, '$declaration', { get: () => declaration })

  return theme as Prettify<Theme<T> & { readonly $declaration: Declaration<T> }>
}

type Theme<T extends object, P extends string = '-'> = {
  [K in keyof T]: T[K] extends Record<PropertyKey, unknown>
    ? Theme<T[K], `${P}-${Exclude<K, symbol>}`>
    : `var(${KebabCase<`${P}-${Exclude<K, symbol>}`>})`
}

type Entry<T extends object, P extends string = '-'> = {
  [K in keyof T]-?: K extends symbol
    ? never
    : T[K] extends Record<PropertyKey, unknown>
      ? Entry<T[K], `${P}-${Exclude<K, symbol>}`>
      : [KebabCase<`${P}-${Exclude<K, symbol>}`>, T[K]]
}[keyof T]

type Declaration<T extends object> =
  Entry<T> extends infer E extends [string, unknown]
    ? { [K in E[0]]: Extract<E, [K, unknown]>[1] }
    : never
