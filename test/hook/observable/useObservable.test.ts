import { useObservable } from '#hook/observable/useObservable'
import { from, Observable, type Observer } from 'rxjs'
import { assert, expect, test } from 'vitest'
import { renderHookServer } from '../../support/renderHookServer'

test('returns undefined during server rendering without an initial value', async () => {
  const observable = from([1, 2, 3])

  const { result } = renderHookServer(() => useObservable(observable))

  expect(result.current).toBeUndefined()
})

test('returns undefined and does not subscribe to a pending observable during server rendering', async () => {
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
  })

  const { result } = renderHookServer(() => useObservable(observable))

  expect(result.current).toBeUndefined()

  assert(!observer)
})

test('returns the initial value without subscribing during server rendering', async () => {
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
  })

  const { result } = renderHookServer(() => useObservable(observable, 0))

  expect(result.current).toBe(0)

  assert(!observer)
})

test('does not subscribe to an observable that emits on subscription during server rendering', async () => {
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
    observer.next(1)
  })

  const { result } = renderHookServer(() => useObservable(observable, 0))

  expect(result.current).toBe(0)

  assert(!observer)
})
