import { AutoComplete } from '#component/select/AutoComplete'
import { fireEvent, render } from '@testing-library/react'
import { act, createRef } from 'react'
import { beforeAll, expect, test, vi } from 'vitest'

function toArray() {
  return Array.from(CSS.highlights.values()).flatMap((highlight) => {
    return Array.from(highlight.values()).map((range) => [
      range.startContainer.textContent,
      range.startOffset,
      range.endContainer.textContent,
      range.endOffset,
    ])
  })
}

beforeAll(() => {
  globalThis.Highlight ??= Set as unknown as typeof Highlight
  CSS.highlights ??= new Map<string, Highlight>()
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

test('renders an input combobox and a listbox of option items', () => {
  function Page() {
    return (
      <AutoComplete
        defaultOpen={true}
        options={[
          { value: '001', label: '001' },
          { value: '002', label: '002' },
        ]}
      />
    )
  }

  const { getByRole } = render(<Page />)

  expect(getByRole('combobox')).toBeInstanceOf(HTMLInputElement)
  expect(getByRole('listbox')).toBeInstanceOf(HTMLUListElement)
  expect(getByRole('option', { name: '001' })).toBeInstanceOf(HTMLLIElement)
  expect(getByRole('option', { name: '002' })).toBeInstanceOf(HTMLLIElement)
})

test('forwards popover anchor props and ref to the combobox input', () => {
  const ref = createRef<AutoComplete>()
  const { getByRole } = render(
    <AutoComplete ref={ref} defaultOpen={true} options={[{ value: '001', label: '001' }]} />
  )

  const input = getByRole('combobox')
  const listbox = getByRole('listbox')

  expect(ref.current?.anchor).toBe(input)
  expect(input).toHaveAttribute('aria-expanded', 'true')
  expect(input).toHaveAttribute('aria-haspopup', 'true')
  expect(input).toHaveAttribute('aria-controls', listbox.id)
  expect(input.parentElement).not.toHaveAttribute('aria-expanded')
})

test('accepts the icon from either the slot or the icon prop without forwarding it', () => {
  function Page() {
    return (
      <>
        <AutoComplete slot={{ icon: { 'data-testid': 'icon1' } as object }} />
        <AutoComplete icon={<div data-testid='icon2' />} />
      </>
    )
  }

  const { getAllByRole, getByTestId } = render(<Page />)

  expect(getByTestId('icon1')).toBeInstanceOf(SVGElement)
  expect(getByTestId('icon2')).toBeInstanceOf(HTMLElement)
  for (const combobox of getAllByRole('combobox')) {
    expect(combobox).not.toHaveAttribute('icon')
  }
})

test('keeps a custom after prop when no icon is provided', () => {
  const { getByRole, getByTestId } = render(<AutoComplete after={<span data-testid='after' />} />)

  expect(getByRole('combobox')).toBeInstanceOf(HTMLInputElement)
  expect(getByTestId('after')).toBeInstanceOf(HTMLSpanElement)
})

test('highlights matching option text and clears it when nothing matches', async () => {
  function Page() {
    return (
      <AutoComplete
        defaultOpen={true}
        options={[
          { value: 'abc', label: 'Abc' },
          { value: 'xyz', label: 'Xyz' },
        ]}
      />
    )
  }

  const { getByRole } = render(<Page />)

  const el = getByRole('combobox') as HTMLInputElement

  await act(() => vi.runOnlyPendingTimersAsync())

  expect(CSS.highlights.size).toBe(0)
  expect(toArray()).toEqual([])

  await act(() => fireEvent.change(el, { target: { value: 'ab' } }))
  await act(() => vi.runOnlyPendingTimersAsync())

  expect(CSS.highlights.size).toBe(1)
  expect(toArray()).toEqual([['Abc', 0, 'Abc', 2]])

  await act(() => fireEvent.change(el, { target: { value: '12' } }))
  await act(() => vi.runOnlyPendingTimersAsync())

  expect(CSS.highlights.size).toBe(0)
  expect(toArray()).toEqual([])

  await act(() => fireEvent.change(el, { target: { value: 'yz' } }))
  await act(() => vi.runOnlyPendingTimersAsync())

  expect(CSS.highlights.size).toBe(1)
  expect(toArray()).toEqual([['Xyz', 1, 'Xyz', 3]])

  await act(() => fireEvent.change(el, { target: { value: '' } }))
  await act(() => vi.runOnlyPendingTimersAsync())

  expect(CSS.highlights.size).toBe(0)
  expect(toArray()).toEqual([])
})
