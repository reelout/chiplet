import { expect, test } from 'vitest'

test('visits elements appended while iterating the array directly', async () => {
  const arr1 = [1, 2, 3]

  for (const val of arr1) {
    if (val === 3) {
      arr1.push(4)
    }

    if (val === 4) {
      arr1.push(5)
    }
  }

  expect(arr1).toEqual([1, 2, 3, 4, 5])
})

test('visits elements appended while iterating values()', async () => {
  const arr1 = [1, 2, 3]

  for (const val of arr1.values()) {
    if (val === 3) {
      arr1.push(4)
    }

    if (val === 4) {
      arr1.push(5)
    }
  }

  expect(arr1).toEqual([1, 2, 3, 4, 5])
})

test('visits elements appended while iterating entries()', async () => {
  const arr1 = [1, 2, 3]

  for (const [_key, val] of arr1.entries()) {
    if (val === 3) {
      arr1.push(4)
    }

    if (val === 4) {
      arr1.push(5)
    }
  }

  expect(arr1).toEqual([1, 2, 3, 4, 5])
})

test('ignores elements appended while iterating a sliced copy', async () => {
  const arr1 = [1, 2, 3]

  for (const val of arr1.slice()) {
    if (val === 3) {
      arr1.push(4)
    }

    if (val === 4) {
      arr1.push(5)
    }
  }

  expect(arr1).toEqual([1, 2, 3, 4])
})
