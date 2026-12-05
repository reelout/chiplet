import { uniq } from '#util/array/uniq'
import { expect, test } from 'vitest'

test('deduplicates values with SameValueZero, collapsing NaN and ±0', () => {
  expect(uniq([1, 2, 2, 3, 1])).toEqual([1, 2, 3])
  expect(uniq(['a', 'b', 'a'])).toEqual(['a', 'b'])
  // 'Set' deduplicates with 'SameValueZero', so 'NaN' and ±0 collapse.
  expect(uniq([NaN, NaN, 1])).toEqual([NaN, 1])
  expect(uniq([+0, -0])).toHaveLength(1)
  expect(uniq([])).toEqual([])
})
