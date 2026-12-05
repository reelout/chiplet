import { compact } from '#util/array/compact'
import { expect, test } from 'vitest'

test('drops values that coerce to false, including NaN', () => {
  expect(compact([0, 1, false, 2, '', 3, null, undefined])).toEqual([1, 2, 3])
  expect(compact([0n, 1n])).toEqual([1n])
  // 'Boolean(NaN)' is false, so 'NaN' is dropped despite not being 'Falsy'.
  expect(compact([NaN, 1])).toEqual([1])
  expect(compact([null, undefined])).toEqual([])
  expect(compact([])).toEqual([])
})
