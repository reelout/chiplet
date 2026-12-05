import { useUniqueId } from '#hook/react/useUniqueId'
import { renderHook } from '@testing-library/react'
import { expect, test } from 'vitest'

test('keeps the generated id stable when the prefix changes', () => {
  let prefix = 'tooltip-'
  const { result, rerender } = renderHook(() => useUniqueId(prefix))
  expect(result.current).toMatch(/^tooltip-[a-z0-9]{8}$/)

  prefix = 'popover-'
  rerender()
  expect(result.current).toMatch(/^tooltip-[a-z0-9]{8}$/)
})
