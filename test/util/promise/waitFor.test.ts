import { waitFor } from '#util/promise/waitFor'
import { expect, test, vi } from 'vitest'

test('resolves the first successful result', async () => {
  const spy = vi.fn(() => 1)
  const promise = waitFor(spy)

  await expect(promise).resolves.toBe(1)
  expect(spy).toHaveBeenCalledTimes(1)
})

test('rejects without calling the callback when the signal is already aborted', async () => {
  const spy = vi.fn(() => 1)
  const promise = waitFor(spy, AbortSignal.abort())

  await expect(promise).rejects.toThrow('This operation was aborted')
  expect(spy).toHaveBeenCalledTimes(0)
})

test('retries after a rejection and resolves the next result', async () => {
  const spy = vi.fn(() => 1).mockRejectedValueOnce(new Error('Test error'))
  const promise = waitFor(spy)

  await expect(promise).resolves.toBe(1)
  expect(spy).toHaveBeenCalledTimes(2)
})
