import { breadthFirstSearch } from '#util/tree/breadthFirstSearch'
import { iterateChildren } from '#util/tree/iterateChildren'
import type { TreeNode } from '#util/tree/node'
import { expect, test } from 'vitest'

test('yields nothing when the starting node is null or undefined', () => {
  expect(Array.from(breadthFirstSearch(null, () => null))).toEqual([])
  expect(Array.from(breadthFirstSearch(undefined, () => null))).toEqual([])
})

test('visits nodes level by level using the child resolver', () => {
  expect(
    Array.from(
      breadthFirstSearch(1, (val) => {
        if (val === 1) return [2, 3]
        if (val === 2) return [4]
        if (val === 3) return []
        return null
      })
    )
  ).toEqual([1, 2, 3, 4])
})

test('visits tree levels from left to right', () => {
  const root = {
    value: 1,
    firstChild: {
      value: 2,
      firstChild: {
        value: 3,
        nextSibling: {
          value: 4,
        },
      },
      nextSibling: {
        value: 5,
        firstChild: {
          value: 6,
          nextSibling: {
            value: 7,
          },
        },
      },
    },
  } as TreeNode<number>

  const result = Array.from(breadthFirstSearch(root, iterateChildren)).map((node) => node.value)

  expect(result).toEqual([1, 2, 5, 3, 4, 6, 7])
})
