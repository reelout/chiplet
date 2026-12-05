export function without<T>(array: readonly T[], ...values: T[]): T[] {
  return array.filter((item) => !values.includes(item))
}
