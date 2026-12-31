import { useShadowRoot } from '#hook/popover/useShadowRoot'
import { render, renderHook } from '@testing-library/react'
import { createRef } from 'react'
import { expect, expectTypeOf, test, vi } from 'vitest'

interface Props extends React.ComponentProps<'div'> {
  delegatesFocus?: boolean | undefined
}

function Host(props: Props) {
  const shadowRoot = useShadowRoot(props)

  return <div {...shadowRoot.props} data-testid='host' />
}

test('attaches an open shadow root and renders children into it', () => {
  const { getByTestId } = render(
    <Host>
      <p data-testid='content'>Test</p>
    </Host>
  )

  const host = getByTestId('host')
  const shadow = host.shadowRoot

  expect(shadow).toBeInstanceOf(window.ShadowRoot)
  expect(shadow?.mode).toBe('open')
  expect(host).toBeEmptyDOMElement()
  expect(shadow?.querySelector('[data-testid="content"]')).toBeInstanceOf(HTMLParagraphElement)
})

test('forwards host props and ref while omitting consumed options', () => {
  const ref = createRef<HTMLDivElement>()
  const spy = vi.spyOn(HTMLElement.prototype, 'attachShadow')

  const { getByTestId } = render(
    <Host data-testid='host' id='island' delegatesFocus={true} ref={ref} />
  )

  const host = getByTestId('host')

  expect(host).toHaveAttribute('id', 'island')
  expect(host).not.toHaveAttribute('delegatesFocus')
  expect(ref.current).toBe(host)
  expect(spy).toHaveBeenCalledWith({ mode: 'open', delegatesFocus: true })

  spy.mockRestore()
})

test('rerender updates children in the shadow root', () => {
  const { getByTestId, rerender } = render(<Host>{'A'}</Host>)

  expect(getByTestId('host').shadowRoot?.textContent).toBe('A')

  rerender(<Host>{'B'}</Host>)

  expect(getByTestId('host').shadowRoot?.textContent).toBe('B')
})

test('removes children from the shadow root on unmount', () => {
  const { getByTestId, unmount } = render(
    <Host>
      <p data-testid='content'>Test</p>
    </Host>
  )

  const host = getByTestId('host')

  expect(host.shadowRoot?.textContent).toBe('Test')

  unmount()

  expect(host.shadowRoot?.childElementCount).toBe(0)
})

test('exposes the normalized props for a narrow input', () => {
  const props: { id: string; delegatesFocus?: boolean | undefined } = {
    id: 'island',
    delegatesFocus: true,
  }
  const { result } = renderHook(() => useShadowRoot(props))

  expectTypeOf(result.current.props.id).toEqualTypeOf<string>()

  expect(result.current.props.id).toBe('island')
  expect(result.current.props.ref).toBeDefined()
  expect(result.current.props).not.toHaveProperty('delegatesFocus')
  expect(result.current.props).not.toHaveProperty('children')
})
