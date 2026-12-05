import { depthFirstSearch } from '#util/tree/depthFirstSearch'
import { iterateChildren } from '#util/tree/iterateChildren'
import type { TreeNode } from '#util/tree/node'
import { expect, test } from 'vitest'

test('yields nothing when the starting node is null or undefined', () => {
  expect(Array.from(depthFirstSearch(null, () => null))).toEqual([])
  expect(Array.from(depthFirstSearch(undefined, () => null))).toEqual([])
})

test('visits nodes depth-first using the child resolver', () => {
  expect(
    Array.from(
      depthFirstSearch(1, (val) => {
        if (val === 1) return [2, 3]
        if (val === 2) return [4]
        if (val === 3) return []
        return null
      })
    )
  ).toEqual([1, 2, 4, 3])
})

test('visits each branch before its following siblings', () => {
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

  const result = Array.from(depthFirstSearch(root, iterateChildren)).map((node) => node.value)

  expect(result).toEqual([1, 2, 3, 4, 5, 6, 7])
})
