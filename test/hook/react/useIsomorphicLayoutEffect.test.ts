import { useIsomorphicLayoutEffect } from '#hook/react/useIsomorphicLayoutEffect'
import { useEffect } from 'react'
import { expect, test } from 'vitest'

test('uses useEffect outside the browser', () => {
  expect(useIsomorphicLayoutEffect).toBe(useEffect)
})
