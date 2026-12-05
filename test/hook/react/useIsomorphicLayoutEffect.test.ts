import { useIsomorphicLayoutEffect } from '#hook/react/useIsomorphicLayoutEffect'
import { useEffect } from 'react'
import { expect, test } from 'vitest'

test('useIsomorphicLayoutEffect', () => {
  expect(useIsomorphicLayoutEffect).toBe(useEffect)
})
