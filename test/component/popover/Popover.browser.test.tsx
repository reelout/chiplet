import { Popover } from '#component/popover/Popover'
import { ThemeProvider } from '#theme/ThemeProvider'
import { render } from '@testing-library/react'
import { createRef } from 'react'
import { expect, test } from 'vitest'

test('defaults to a div and renders the configured elementType', () => {
  const ref = createRef<Popover<'div' | 'ul'>>()

  const { rerender } = render(<Popover<'div' | 'ul'> open={true} ref={ref} />)

  expect(ref.current?.positioned).toBeInstanceOf(HTMLDivElement)

  rerender(<Popover<'div' | 'ul'> elementType='ul' open={true} ref={ref} />)

  expect(ref.current?.positioned).toBeInstanceOf(HTMLUListElement)
})

test('exposes the anchor and positioned element through the ref', () => {
  const ref = createRef<Popover>()

  const { rerender, getByRole } = render(<Popover key={0} anchor={<button />} ref={ref} />)

  expect(ref.current?.anchor).toBeInstanceOf(HTMLButtonElement)
  expect(ref.current?.positioned).toBeNull()

  rerender(<Popover key={1} anchor={<button />} defaultOpen={true} ref={ref} />)

  expect(ref.current?.anchor).toBeInstanceOf(HTMLButtonElement)
  expect(ref.current?.positioned).toBe(getByRole('dialog'))
})

test('inherits the provider typography inside the portal', () => {
  const { getByRole } = render(
    <ThemeProvider>
      <Popover anchor={<button />} defaultOpen={true} />
    </ThemeProvider>
  )

  expect(getComputedStyle(getByRole('dialog')).fontSize).toBe('14px')
})
