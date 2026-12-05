import { useIsomorphicLayoutEffect } from '#hook/react/useIsomorphicLayoutEffect'
import { useLayoutEffect } from 'react'
import { expect, test } from 'vitest'

test('uses useLayoutEffect in the browser', () => {
  expect(useIsomorphicLayoutEffect).toBe(useLayoutEffect)
})
