import { useInteractive } from '#hook/accessibility/useInteractive'
import { VirtualActive } from '#hook/accessibility/attribute.css'
import { preventDefault } from '#util/document/event'
import { fireEvent, render, renderHook } from '@testing-library/react'
import { act, createRef } from 'react'
import { assert, expect, expectTypeOf, test, vi } from 'vitest'
import { createKeyboardEvent as createEvent } from '../../support/createKeyboardEvent'

test('returns button props and removes click handlers when disabled', () => {
  let disabled: boolean | undefined = undefined
  const onClick = vi.fn()
  const onClickCapture = vi.fn()
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()

  const { result, rerender } = renderHook(() =>
    useInteractive({ disabled, onClick, onClickCapture, onKeyDown, onKeyUp })
  )

  expect(result.current.props).not.toHaveProperty('disabled')

  expect(result.current).toEqual({
    props: {
      role: 'button',
      tabIndex: 0,
      'aria-disabled': undefined,
      [VirtualActive]: undefined,
      onClick,
      onClickCapture,
      onKeyDown: expect.any(Function),
      onKeyUp: expect.any(Function),
    },
    disabled: false,
  })

  disabled = true
  rerender()

  expect(result.current).toEqual({
    props: {
      role: 'button',
      tabIndex: -1,
      'aria-disabled': true,
      [VirtualActive]: undefined,
      onClick: undefined,
      onClickCapture: undefined,
      onKeyDown: expect.any(Function),
      onKeyUp: expect.any(Function),
    },
    disabled: true,
  })
})

test('exposes the normalized props for a narrow input', () => {
  const { result } = renderHook(() => useInteractive({ role: 'menuitem' }))

  expectTypeOf(result.current.props.role).toEqualTypeOf<'menuitem'>()
  expectTypeOf(result.current.props['aria-disabled']).toEqualTypeOf<
    React.AriaAttributes['aria-disabled']
  >()
  expectTypeOf(result.current.props.tabIndex).toEqualTypeOf<number | undefined>()
  expectTypeOf(result.current.props.onKeyDown).toEqualTypeOf<
    React.KeyboardEventHandler<HTMLElement> | undefined
  >()
  expectTypeOf(result.current.props).not.toHaveProperty('disabled')

  expect(result.current.props).not.toHaveProperty('disabled')
  expect(result.current.props['aria-disabled']).toBeUndefined()
  expect(result.current.props.role).toBe('menuitem')
  expect(result.current.props.tabIndex).toBe(0)
  expect(result.current.props.onKeyDown).toEqual(expect.any(Function))
})

test('skips activation while disabled but still calls the key handlers', async () => {
  let disabled = false
  const target = document.createElement('button')
  const onClick = vi.spyOn(target, 'click')
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()

  const { result, rerender } = renderHook(() => useInteractive({ disabled, onKeyDown, onKeyUp }))

  await act(() =>
    result.current.props.onKeyDown(
      createEvent({ target, type: 'keydown', key: 'Enter', detail: 11 })
    )
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: 'Enter', detail: 12 }))
  )
  await act(() =>
    result.current.props.onKeyDown(createEvent({ target, type: 'keydown', key: ' ', detail: 13 }))
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: ' ', detail: 14 }))
  )

  disabled = true
  rerender()

  await act(() =>
    result.current.props.onKeyDown(
      createEvent({ target, type: 'keydown', key: 'Enter', detail: 21 })
    )
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: 'Enter', detail: 22 }))
  )
  await act(() =>
    result.current.props.onKeyDown(createEvent({ target, type: 'keydown', key: ' ', detail: 23 }))
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: ' ', detail: 24 }))
  )

  expect(onClick).toHaveBeenCalledTimes(2)
  expect(onKeyDown).toHaveBeenCalledTimes(4)
  expect(onKeyDown).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({ defaultPrevented: true, detail: 11 })
  )
  expect(onKeyDown).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ defaultPrevented: true, detail: 13 })
  )
  expect(onKeyDown).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({ defaultPrevented: false, detail: 21 })
  )
  expect(onKeyDown).toHaveBeenNthCalledWith(
    4,
    expect.objectContaining({ defaultPrevented: false, detail: 23 })
  )
  expect(onKeyUp).toHaveBeenCalledTimes(4)
  expect(onKeyUp).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({ defaultPrevented: false, detail: 12 })
  )
  expect(onKeyUp).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ defaultPrevented: true, detail: 14 })
  )
  expect(onKeyUp).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({ defaultPrevented: false, detail: 22 })
  )
  expect(onKeyUp).toHaveBeenNthCalledWith(
    4,
    expect.objectContaining({ defaultPrevented: false, detail: 24 })
  )
})

test('skips activation when a key handler prevents the default', async () => {
  const target = document.createElement('button')
  const onClick = vi.spyOn(target, 'click')
  const onKeyDown = vi
    .fn()
    .mockImplementationOnce(preventDefault)
    .mockImplementationOnce(preventDefault)
  const onKeyUp = vi
    .fn()
    .mockImplementationOnce(preventDefault)
    .mockImplementationOnce(preventDefault)

  const { result } = renderHook(() => useInteractive({ onKeyDown, onKeyUp }))

  await act(() =>
    result.current.props.onKeyDown(
      createEvent({ target, type: 'keydown', key: 'Enter', detail: 11 })
    )
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: 'Enter', detail: 12 }))
  )
  await act(() =>
    result.current.props.onKeyDown(createEvent({ target, type: 'keydown', key: ' ', detail: 13 }))
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: ' ', detail: 14 }))
  )

  await act(() =>
    result.current.props.onKeyDown(
      createEvent({ target, type: 'keydown', key: 'Enter', detail: 21 })
    )
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: 'Enter', detail: 22 }))
  )
  await act(() =>
    result.current.props.onKeyDown(createEvent({ target, type: 'keydown', key: ' ', detail: 23 }))
  )
  await act(() =>
    result.current.props.onKeyUp(createEvent({ target, type: 'keyup', key: ' ', detail: 24 }))
  )

  expect(onClick).toHaveBeenCalledTimes(2)
  expect(onKeyDown).toHaveBeenCalledTimes(4)
  expect(onKeyDown).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({ defaultPrevented: true, detail: 11 })
  )
  expect(onKeyDown).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ defaultPrevented: true, detail: 13 })
  )
  expect(onKeyDown).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({ defaultPrevented: true, detail: 21 })
  )
  expect(onKeyDown).toHaveBeenNthCalledWith(
    4,
    expect.objectContaining({ defaultPrevented: true, detail: 23 })
  )
  expect(onKeyUp).toHaveBeenCalledTimes(4)
  expect(onKeyUp).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({ defaultPrevented: true, detail: 12 })
  )
  expect(onKeyUp).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ defaultPrevented: true, detail: 14 })
  )
  expect(onKeyUp).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({ defaultPrevented: false, detail: 22 })
  )
  expect(onKeyUp).toHaveBeenNthCalledWith(
    4,
    expect.objectContaining({ defaultPrevented: true, detail: 24 })
  )
})

test('preserves a custom role and derives tabIndex from disabled', () => {
  let disabled: boolean | undefined = undefined

  const { result, rerender } = renderHook(() => useInteractive({ role: 'menuitem', disabled }))

  expect(result.current).toMatchObject({
    props: { role: 'menuitem', tabIndex: 0 },
    disabled: false,
  })

  disabled = true
  rerender()

  expect(result.current).toMatchObject({
    props: { role: 'menuitem', tabIndex: -1 },
    disabled: true,
  })
})

test('keeps an explicit tabIndex when disabled', () => {
  let tabIndex = -1
  let disabled: boolean | undefined = undefined

  const { result, rerender } = renderHook(() => useInteractive({ tabIndex, disabled }))

  expect(result.current).toMatchObject({
    props: { role: 'button', tabIndex: -1 },
    disabled: false,
  })

  tabIndex = 0
  disabled = true
  rerender()

  expect(result.current).toMatchObject({
    props: { role: 'button', tabIndex: 0 },
    disabled: true,
  })
})

test('forwards click events to onClick and onClickCapture', async () => {
  const disabled: boolean | undefined = undefined
  const onClick = vi.fn()
  const onClickCapture = vi.fn()
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()
  const ref = createRef<HTMLDivElement>()

  function Page() {
    return (
      <div
        {...useInteractive({
          disabled,
          onClick,
          onClickCapture,
          onKeyDown,
          onKeyUp,
          ref,
        }).props}
      />
    )
  }

  render(<Page />)

  assert(ref.current instanceof HTMLDivElement)

  const spy = vi.spyOn(ref.current, 'click')

  {
    await act(() => {
      ref.current?.focus()
      expect(ref.current).toHaveFocus()
    })
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })

    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClickCapture).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'click',
        target: ref.current,
        defaultPrevented: false,
      })
    )
    expect(onClickCapture).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'click',
        target: ref.current,
        defaultPrevented: false,
      })
    )
  }
})

test('toggles VirtualActive on Space and restores an explicit prop value', async () => {
  function Page(props: React.ComponentProps<'div'>) {
    return <div {...useInteractive(props).props} />
  }

  const { getByRole, rerender } = render(null)

  {
    rerender(<Page key={1} />)

    const button = getByRole('button')

    expect(button).toBeInstanceOf(HTMLDivElement)
    expect(button).not.toHaveAttribute(VirtualActive)

    await fireEvent.keyDown(button, { key: ' ' })

    expect(button).toHaveAttribute(VirtualActive, 'true')

    await fireEvent.keyUp(button, { key: ' ' })

    expect(button).not.toHaveAttribute(VirtualActive)
  }

  {
    rerender(<Page key={2} {...{ [VirtualActive]: false }} />)

    const button = getByRole('button')

    expect(button).toBeInstanceOf(HTMLDivElement)
    expect(button).toHaveAttribute(VirtualActive, 'false')

    await fireEvent.keyDown(button, { key: ' ' })

    expect(button).toHaveAttribute(VirtualActive, 'true')

    await fireEvent.keyUp(button, { key: ' ' })

    expect(button).toHaveAttribute(VirtualActive, 'false')
  }

  {
    rerender(<Page key={3} {...{ [VirtualActive]: true }} />)

    const button = getByRole('button')

    expect(button).toBeInstanceOf(HTMLDivElement)
    expect(button).toHaveAttribute(VirtualActive, 'true')

    await fireEvent.keyDown(button, { key: ' ' })

    expect(button).toHaveAttribute(VirtualActive, 'true')

    await fireEvent.keyUp(button, { key: ' ' })

    expect(button).toHaveAttribute(VirtualActive, 'true')
  }
})

test('clicks on Enter keydown but not keyup, and not while disabled', async () => {
  let disabled: boolean | undefined = undefined
  const onClick = vi.fn()
  const onClickCapture = vi.fn()
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()
  const ref = createRef<HTMLDivElement>()

  function Page() {
    return (
      <div
        {...useInteractive({
          disabled,
          onClick,
          onClickCapture,
          onKeyDown,
          onKeyUp,
          ref,
        }).props}
      />
    )
  }

  const { rerender } = render(<Page />)

  assert(ref.current instanceof HTMLDivElement)

  const spy = vi.spyOn(ref.current, 'click')

  {
    await act(() => {
      ref.current?.focus()
      expect(ref.current).toHaveFocus()
    })
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClickCapture).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keydown',
        target: ref.current,
        key: 'Enter',
        defaultPrevented: true,
      })
    )
    expect(onKeyUp).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClickCapture).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keyup',
        target: ref.current,
        key: 'Enter',
        defaultPrevented: false,
      })
    )
  }

  disabled = true
  vi.clearAllMocks()
  rerender(<Page />)

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keydown',
        target: ref.current,
        key: 'Enter',
        defaultPrevented: false,
      })
    )
    expect(onKeyUp).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keyup',
        target: ref.current,
        key: 'Enter',
        defaultPrevented: false,
      })
    )
  }
})

test('sets active on Space keydown, clicks on keyup, and clears active when disabled', async () => {
  let disabled: boolean | undefined = undefined
  const onClick = vi.fn()
  const onClickCapture = vi.fn()
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()
  const ref = createRef<HTMLDivElement>()

  function Page() {
    return (
      <div
        {...useInteractive({
          disabled,
          onClick,
          onClickCapture,
          onKeyDown,
          onKeyUp,
          ref,
        }).props}
      />
    )
  }

  const { rerender } = render(<Page />)

  assert(ref.current instanceof HTMLDivElement)

  const spy = vi.spyOn(ref.current, 'click')

  {
    await act(() => {
      ref.current?.focus()
      expect(ref.current).toHaveFocus()
    })
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).toHaveAttribute(VirtualActive, 'true')
    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keydown',
        target: ref.current,
        key: ' ',
        defaultPrevented: true,
      })
    )
    expect(onKeyUp).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClickCapture).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keyup',
        target: ref.current,
        key: ' ',
        defaultPrevented: true,
      })
    )
  }

  vi.clearAllMocks()

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).toHaveAttribute(VirtualActive, 'true')
    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keydown',
        target: ref.current,
        key: ' ',
        defaultPrevented: true,
      })
    )
    expect(onKeyUp).toHaveBeenCalledTimes(0)
  }

  disabled = true
  rerender(<Page />)

  {
    expect(ref.current).not.toHaveAttribute(VirtualActive)

    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).not.toHaveAttribute(VirtualActive)
  }

  disabled = false
  rerender(<Page />)

  {
    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keyup',
        target: ref.current,
        key: ' ',
        defaultPrevented: false,
      })
    )
  }
})

test('does not click on Enter when the key handlers prevent the default', async () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()
  const onKeyDown = vi.fn(preventDefault)
  const onKeyUp = vi.fn(preventDefault)
  const ref = createRef<HTMLDivElement>()

  function Page() {
    return (
      <div
        {...useInteractive({
          onClick,
          onClickCapture,
          onKeyDown,
          onKeyUp,
          ref,
        }).props}
      />
    )
  }

  render(<Page />)

  assert(ref.current instanceof HTMLDivElement)

  const spy = vi.spyOn(ref.current, 'click')

  {
    await act(() => {
      ref.current?.focus()
      expect(ref.current).toHaveFocus()
    })
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keydown',
        target: ref.current,
        key: 'Enter',
        defaultPrevented: true,
      })
    )
    expect(onKeyUp).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keyup',
        target: ref.current,
        key: 'Enter',
        defaultPrevented: true,
      })
    )
  }
})

test('does not click on Space when the key handlers prevent the default', async () => {
  const onClick = vi.fn()
  const onClickCapture = vi.fn()
  const onKeyDown = vi.fn(preventDefault)
  const onKeyUp = vi.fn(preventDefault)
  const ref = createRef<HTMLDivElement>()

  function Page() {
    return (
      <div
        {...useInteractive({
          onClick,
          onClickCapture,
          onKeyDown,
          onKeyUp,
          ref,
        }).props}
      />
    )
  }

  render(<Page />)

  assert(ref.current instanceof HTMLDivElement)

  const spy = vi.spyOn(ref.current, 'click')

  {
    await act(() => {
      ref.current?.focus()
      expect(ref.current).toHaveFocus()
    })
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(spy).toHaveBeenCalledTimes(0)
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onClickCapture).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keydown',
        target: ref.current,
        key: ' ',
        defaultPrevented: true,
      })
    )
    expect(onKeyUp).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'keyup',
        target: ref.current,
        key: ' ',
        defaultPrevented: true,
      })
    )
  }
})

test('keeps the active state through an Enter press while Space is held', async () => {
  const onClick = vi.fn()
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()
  const ref = createRef<HTMLDivElement>()

  function Page() {
    return (
      <div
        {...useInteractive({
          onClick,
          onKeyDown,
          onKeyUp,
          ref,
        }).props}
      />
    )
  }

  render(<Page />)

  assert(ref.current instanceof HTMLDivElement)

  {
    await act(() => {
      ref.current?.focus()

      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).toHaveFocus()
    expect(ref.current).toHaveAttribute(VirtualActive, 'true')
    expect(onClick).toHaveBeenCalledTimes(0)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyUp).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).toHaveFocus()
    expect(ref.current).toHaveAttribute(VirtualActive, 'true')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledTimes(2)
    expect(onKeyUp).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).toHaveFocus()
    expect(ref.current).toHaveAttribute(VirtualActive, 'true')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledTimes(2)
    expect(onKeyUp).toHaveBeenCalledTimes(1)
  }

  {
    await act(() => {
      ref.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref.current).toHaveFocus()
    expect(ref.current).not.toHaveAttribute(VirtualActive)
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(onKeyDown).toHaveBeenCalledTimes(2)
    expect(onKeyUp).toHaveBeenCalledTimes(2)
  }
})

test('clears the active state and calls onBlur when focus moves away', async () => {
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()
  const onFocus = vi.fn()
  const onBlur = vi.fn()
  const ref1 = createRef<HTMLDivElement>()
  const ref2 = createRef<HTMLButtonElement>()

  function Page() {
    return (
      <>
        <div
          {...useInteractive({
            onKeyDown,
            onKeyUp,
            onFocus,
            onBlur,
            ref: ref1,
          }).props}
        />
        <button ref={ref2} />
      </>
    )
  }

  render(<Page />)

  assert(ref1.current instanceof HTMLDivElement)
  assert(ref2.current instanceof HTMLButtonElement)

  {
    await act(() => {
      ref1.current?.focus()

      ref1.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          repeat: true,
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref1.current).toHaveFocus()
    expect(ref1.current).toHaveAttribute(VirtualActive, 'true')
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref1.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Tab',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref1.current).toHaveFocus()
    expect(ref1.current).toHaveAttribute(VirtualActive, 'true')
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref2.current?.focus()

      ref2.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Tab',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref2.current).toHaveFocus()
    expect(ref1.current).not.toHaveAttribute(VirtualActive)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  }

  {
    await act(() => {
      ref2.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref2.current).toHaveFocus()
    expect(ref1.current).not.toHaveAttribute(VirtualActive)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  }

  expect(onKeyDown).toHaveBeenCalledTimes(2)
  expect(onKeyDown).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keydown',
      target: ref1.current,
      key: ' ',
      defaultPrevented: true,
    })
  )
  expect(onKeyDown).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keydown',
      target: ref1.current,
      key: 'Tab',
      defaultPrevented: false,
    })
  )
  expect(onKeyUp).toHaveBeenCalledTimes(0)
})

test('does not click on Space keyup after focus returns from a blur', async () => {
  const onClick = vi.fn()
  const onKeyDown = vi.fn()
  const onKeyUp = vi.fn()
  const onFocus = vi.fn()
  const onBlur = vi.fn()
  const ref1 = createRef<HTMLDivElement>()
  const ref2 = createRef<HTMLButtonElement>()

  function Page() {
    return (
      <>
        <div
          {...useInteractive({
            onClick,
            onKeyDown,
            onKeyUp,
            onFocus,
            onBlur,
            ref: ref1,
          }).props}
        />
        <button ref={ref2} />
      </>
    )
  }

  render(<Page />)

  assert(ref1.current instanceof HTMLDivElement)
  assert(ref2.current instanceof HTMLButtonElement)

  {
    await act(() => {
      ref1.current?.focus()

      ref1.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          repeat: true,
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref1.current).toHaveFocus()
    expect(ref1.current).toHaveAttribute(VirtualActive, 'true')
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(0)
  }

  {
    await act(() => {
      ref1.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Tab',
          bubbles: true,
          cancelable: true,
        })
      )

      ref2.current?.focus()

      ref2.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Tab',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref2.current).toHaveFocus()
    expect(ref1.current).not.toHaveAttribute(VirtualActive)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  }

  {
    await act(() => {
      ref2.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Tab',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        })
      )

      ref1.current?.focus()

      ref1.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: 'Tab',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref1.current).toHaveFocus()
    expect(ref1.current).not.toHaveAttribute(VirtualActive)
    expect(onFocus).toHaveBeenCalledTimes(2)
    expect(onBlur).toHaveBeenCalledTimes(1)
  }

  {
    await act(() => {
      ref1.current?.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        })
      )
    })

    expect(ref1.current).toHaveFocus()
    expect(ref1.current).not.toHaveAttribute(VirtualActive)
    expect(onFocus).toHaveBeenCalledTimes(2)
    expect(onBlur).toHaveBeenCalledTimes(1)
  }

  expect(onClick).toHaveBeenCalledTimes(0)
  expect(onKeyDown).toHaveBeenCalledTimes(2)
  expect(onKeyDown).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keydown',
      target: ref1.current,
      key: ' ',
      defaultPrevented: true,
    })
  )
  expect(onKeyDown).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keydown',
      target: ref1.current,
      key: 'Tab',
      defaultPrevented: false,
    })
  )
  expect(onKeyUp).toHaveBeenCalledTimes(2)
  expect(onKeyUp).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keyup',
      target: ref1.current,
      key: 'Tab',
      shiftKey: true,
      defaultPrevented: false,
    })
  )
  expect(onKeyUp).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keyup',
      target: ref1.current,
      key: ' ',
      defaultPrevented: false,
    })
  )
})
