import type { Prettify } from '#util/type/prettify'
import { expectTypeOf, test } from 'vitest'

test('Prettify - flattens an intersection into a single object type', () => {
  type Source = { a: number } & { b: string }

  expectTypeOf<Prettify<Source>>().toEqualTypeOf<{ a: number; b: string }>()
})

test('Prettify - preserves a union of object types', () => {
  type Source = { a: number } | { b: string }

  expectTypeOf<Prettify<Source>>().toEqualTypeOf<
    { a: number } | { b: string }
  >()
})

test('Prettify - preserves a union of string literals', () => {
  type Source = 'above' | 'above-start'

  expectTypeOf<Prettify<Source>>().toEqualTypeOf<'above' | 'above-start'>()
})
