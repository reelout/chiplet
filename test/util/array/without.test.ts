import { without } from '#util/array/without'
import { expect, test } from 'vitest'

test('without', () => {
  expect(without([1, 2, 3, 4], 2, 4)).toEqual([1, 3])
  expect(without([1, 2, 2, 3], 2)).toEqual([1, 3])
  expect(without([1, 2, 3], 5)).toEqual([1, 2, 3])
  // 'Array.prototype.includes' matches 'NaN' via 'SameValueZero'.
  expect(without([NaN, 1], NaN)).toEqual([1])
  expect(without([], 1)).toEqual([])
})
