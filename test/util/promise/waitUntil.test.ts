import { waitUntil } from '#util/promise/waitUntil'
import { expect, test, vi } from 'vitest'

test('resolves the first non-null result', async () => {
  const spy = vi.fn(() => 1)
  const promise = waitUntil(spy)

  await expect(promise).resolves.toBe(1)
  expect(spy).toHaveBeenCalledTimes(1)
})

test('rejects without calling the callback when the signal is already aborted', async () => {
  const spy = vi.fn(() => 1)
  const promise = waitUntil(spy, AbortSignal.abort())

  await expect(promise).rejects.toThrow('This operation was aborted')
  expect(spy).toHaveBeenCalledTimes(0)
})

test('retries while the callback returns null', async () => {
  const spy = vi.fn((): number | null => 1).mockReturnValueOnce(null)
  const promise = waitUntil(spy)

  await expect(promise).resolves.toBe(1)
  expect(spy).toHaveBeenCalledTimes(2)
})
