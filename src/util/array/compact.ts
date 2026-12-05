export type Falsy = false | 0 | 0n | '' | null | undefined

export function compact<T>(array: readonly (T | Falsy)[]): T[] {
  return array.filter((item): item is T => Boolean(item))
}
