import { Portal } from '#component/popover/Portal'
import {
  darkColorSchemeClass,
  darkLightColorSchemeClass,
  globalContainerClass,
  lightColorSchemeClass,
  lightDarkColorSchemeClass,
} from '#theme/global.css'
import { semantic } from '#theme/semantic.css'
import { theme } from '#theme/theme'
import { ThemeProvider } from '#theme/ThemeProvider'
import { render } from '@testing-library/react'
import { act, createRef } from 'react'
import { assert, expect, test, vi } from 'vitest'
import { createKeyboardEvent as createEvent } from '../../support/createKeyboardEvent'

function getThemedWrapper(content: HTMLElement) {
  const wrapper = content.parentElement

  assert(wrapper instanceof HTMLDivElement)

  return wrapper
}

test('mounts content under document.body by default', () => {
  const ref = createRef<HTMLDivElement>()

  const { getByTestId } = render(
    <div data-testid='container'>
      <Portal>
        <div data-testid='content' ref={ref}>
          Content
        </div>
      </Portal>
    </div>
  )

  expect(ref.current).toBeInstanceOf(HTMLDivElement)
  expect(getByTestId('container')).toBeEmptyDOMElement()
  expect(document.body).toContainElement(ref.current)
})

test('mounts content into the container element when provided', () => {
  const doc = document.createElement('div')
  const ref = createRef<HTMLDivElement>()

  const { getByTestId } = render(
    <div data-testid='container'>
      <Portal container={doc}>
        <div data-testid='content' ref={ref}>
          Content
        </div>
      </Portal>
    </div>
  )

  expect(ref.current).toBeInstanceOf(HTMLDivElement)
  expect(getByTestId('container')).toBeEmptyDOMElement()
  expect(document.body).not.toContainElement(ref.current)
  expect(doc).toContainElement(ref.current)
})

test('delivers events to the React parent but not native DOM ancestors', async () => {
  const ref1 = createRef<HTMLDivElement>()
  const ref2 = createRef<HTMLDivElement>()
  const spy1 = vi.fn()
  const spy2 = vi.fn()

  render(
    <div role='menuitem' ref={ref1} tabIndex={-1} onKeyDown={spy2}>
      <Portal>
        <div role='menu' ref={ref2} />
      </Portal>
    </div>
  )

  ref1.current?.addEventListener('keydown', spy1)

  await act(() => createEvent({ target: ref2.current, key: 'Enter' }))

  expect(spy1).toHaveBeenCalledTimes(0)
  expect(spy2).toHaveBeenCalledTimes(1)
  expect(spy2).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'keydown',
      key: 'Enter',
      target: ref2.current,
    })
  )
})

test('wraps portaled content in the active theme container', () => {
  const { getByTestId } = render(
    <div data-testid='root'>
      <ThemeProvider>
        <Portal>
          <div data-testid='content'>Content</div>
        </Portal>
      </ThemeProvider>
    </div>
  )

  const content = getByTestId('content')
  const wrapper = getThemedWrapper(content)

  expect(getByTestId('root')).not.toContainElement(content)
  expect(document.body).toContainElement(wrapper)
  expect(wrapper).toHaveClass(globalContainerClass)
  expect(getComputedStyle(wrapper).display).toBe('contents')
  expect(wrapper).not.toHaveClass(lightColorSchemeClass)
  expect(wrapper).not.toHaveClass(darkColorSchemeClass)
  expect(wrapper).not.toHaveClass(darkLightColorSchemeClass)
})

test('updates the wrapper color scheme with the provider', () => {
  const { rerender, getByTestId } = render(
    <ThemeProvider colorScheme='dark'>
      <Portal>
        <div data-testid='content'>Content</div>
      </Portal>
    </ThemeProvider>
  )

  const wrapper = getThemedWrapper(getByTestId('content'))

  expect(wrapper).toHaveClass(darkColorSchemeClass)
  expect(getComputedStyle(wrapper).colorScheme).toBe('dark')

  rerender(
    <ThemeProvider colorScheme='light'>
      <Portal>
        <div data-testid='content'>Content</div>
      </Portal>
    </ThemeProvider>
  )

  expect(wrapper).toHaveClass(lightColorSchemeClass)
  expect(wrapper).not.toHaveClass(darkColorSchemeClass)
  expect(getComputedStyle(wrapper).colorScheme).toBe('light')

  rerender(
    <ThemeProvider colorScheme='light dark'>
      <Portal>
        <div data-testid='content'>Content</div>
      </Portal>
    </ThemeProvider>
  )

  expect(wrapper).toHaveClass(lightDarkColorSchemeClass)
  expect(wrapper).not.toHaveClass(lightColorSchemeClass)
  expect(wrapper).not.toHaveClass(darkColorSchemeClass)
  expect(wrapper).not.toHaveClass(darkLightColorSchemeClass)
  expect(getComputedStyle(wrapper).colorScheme).toBe('light dark')

  rerender(
    <ThemeProvider colorScheme='dark light'>
      <Portal>
        <div data-testid='content'>Content</div>
      </Portal>
    </ThemeProvider>
  )

  expect(wrapper).toHaveClass(darkLightColorSchemeClass)
  expect(wrapper).not.toHaveClass(darkColorSchemeClass)
  expect(wrapper).not.toHaveClass(lightColorSchemeClass)
  expect(getComputedStyle(wrapper).colorScheme).toBe('dark light')
})

test('resolves different theme colors for light and dark portaled content', () => {
  const { getByTestId } = render(
    <>
      <ThemeProvider colorScheme='light'>
        <Portal>
          <div data-testid='light'>Content</div>
        </Portal>
      </ThemeProvider>
      <ThemeProvider colorScheme='dark'>
        <Portal>
          <div data-testid='dark'>Content</div>
        </Portal>
      </ThemeProvider>
    </>
  )

  const light = getThemedWrapper(getByTestId('light'))
  const dark = getThemedWrapper(getByTestId('dark'))

  expect(getComputedStyle(light).color).not.toBe(getComputedStyle(dark).color)
})

test('applies custom theme overrides to portaled content', () => {
  const { getByTestId } = render(
    <ThemeProvider theme={{ color: { foreground: { primary: 'rgb(1, 2, 3)' } } }}>
      <Portal>
        <div data-testid='content' style={{ color: semantic.color.foreground.primary }}>
          Content
        </div>
      </Portal>
    </ThemeProvider>
  )

  expect(getComputedStyle(getByTestId('content')).color).toBe('rgb(1, 2, 3)')
})

test('applies component token overrides to portaled content', () => {
  const { getByTestId } = render(
    <ThemeProvider theme={{ button: { primary: { accent: { background: 'rgb(7, 8, 9)' } } } }}>
      <Portal>
        <div
          data-testid='content'
          style={{ backgroundColor: theme.button.primary.accent.background }}
        />
      </Portal>
    </ThemeProvider>
  )

  expect(getComputedStyle(getByTestId('content')).backgroundColor).toBe('rgb(7, 8, 9)')
})

test('scopes nested providers to the innermost theme', () => {
  const { getByTestId } = render(
    <ThemeProvider colorScheme='light'>
      <ThemeProvider colorScheme='dark'>
        <Portal>
          <div data-testid='content'>Content</div>
        </Portal>
      </ThemeProvider>
    </ThemeProvider>
  )

  const wrapper = getThemedWrapper(getByTestId('content'))

  expect(wrapper).toHaveClass(darkColorSchemeClass)
  expect(wrapper).not.toHaveClass(lightColorSchemeClass)
})
