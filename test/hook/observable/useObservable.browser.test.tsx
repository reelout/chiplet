import { useObservable } from '#hook/observable/useObservable'
import { renderHook } from '@testing-library/react'
import { act } from 'react'
import { from, Observable, type Observer } from 'rxjs'
import { assert, expect, test } from 'vitest'

test('returns the last value from a synchronously emitting observable', async () => {
  let count = 0
  const observable = from([1, 2, 3])

  const { result } = renderHook(() => {
    count += 1
    return useObservable(observable)
  })

  expect(result.current).toBe(3)

  expect(count).toBe(2)
})

test('starts undefined without an initial value and reflects later emissions', async () => {
  let count = 0
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
  })

  const { result } = renderHook(() => {
    count += 1
    return useObservable(observable)
  })

  expect(result.current).toBeUndefined()

  act(() => {
    assert(observer)
    observer.next(1)
  })

  expect(result.current).toBe(1)

  act(() => {
    assert(observer)
    observer.next(2)
    observer.next(3)
    observer.next(4)
    observer.complete()
  })

  expect(result.current).toBe(4)

  expect(count).toBe(3)
})

test('replaces the initial value with the first emission', async () => {
  let count = 0
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
  })

  const { result } = renderHook(() => {
    count += 1
    return useObservable(observable, 0)
  })

  expect(result.current).toBe(0)

  act(() => {
    assert(observer)
    observer.next(1)
    observer.complete()
  })

  expect(result.current).toBe(1)

  expect(count).toBe(2)
})

test('prefers a synchronous emission during subscription to the initial value', async () => {
  let count = 0
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
    observer.next(1)
  })

  const { result } = renderHook(() => {
    count += 1
    return useObservable(observable, 0)
  })

  expect(result.current).toBe(1)

  act(() => {
    assert(observer)
    observer.next(2)
    observer.next(3)
    observer.next(4)
    observer.complete()
  })

  expect(result.current).toBe(4)

  expect(count).toBe(3)
})

test('does not rerender when emissions repeat the current value', async () => {
  let count = 0
  let observer: Observer<number> | undefined

  const observable = new Observable((subscriber) => {
    observer = subscriber
    observer.next(0)
  })

  const { result } = renderHook(() => {
    count += 1
    return useObservable(observable, 0)
  })

  expect(result.current).toBe(0)

  act(() => {
    assert(observer)
    observer.next(1)
    observer.next(1)
  })

  expect(result.current).toBe(1)

  act(() => {
    assert(observer)
    observer.next(1)
    observer.next(1)
    observer.complete()
  })

  expect(result.current).toBe(1)

  expect(count).toBe(2)
})
