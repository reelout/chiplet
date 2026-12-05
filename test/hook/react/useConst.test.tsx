import { useConst } from '#hook/react/useConst'
import { renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

test('invokes the factory only once across rerenders', () => {
  let count = 0
  const spy = vi.fn(() => ++count)

  const { result, rerender } = renderHook(() => useConst(spy))

  expect(result.current).toBe(1)

  rerender()

  expect(result.current).toBe(1)

  expect(spy).toHaveBeenCalledTimes(1)
})
