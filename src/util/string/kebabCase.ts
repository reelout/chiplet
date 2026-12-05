import { split } from './split'

type Space = ' ' | '\t' | '\n' | '\r'
type Upper<C extends string> = C extends Lowercase<C> ? never : C
type Lower<C extends string> = C extends Uppercase<C> ? never : C

type Dash<A extends string, B extends string, R extends string> =
  B extends Upper<B>
    ? A extends Upper<A>
      ? R extends `${infer C}${string}`
        ? C extends Lower<C>
          ? '-'
          : ''
        : ''
      : A extends Lower<A> | `${number}`
        ? '-'
        : ''
    : ''

export type KebabCase<S extends string> = string extends S
  ? string
  : S extends `${Space}${infer R}`
    ? KebabCase<R>
    : S extends `${infer L}${Space}`
      ? KebabCase<L>
      : S extends `${infer A}${infer B}${infer R}`
        ? `${Lowercase<A>}${B extends Space ? `-${KebabCase<R>}` : `${Dash<A, B, R>}${KebabCase<`${B}${R}`>}`}`
        : Lowercase<S>

export function kebabCase<T extends string>(str: T) {
  return split(str).join('-').toLowerCase() as KebabCase<T>
}
