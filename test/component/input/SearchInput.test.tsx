import { SearchInput } from '#component/input/SearchInput'
import { preventDefault } from '#util/document/event'
import { fireEvent, render } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { act } from 'react'
import { expect, test, vi } from 'vitest'

test('SearchInput - shows the default icon unless before is null', async () => {
  const { queryByRole, rerender } = render(null)

  rerender(<SearchInput before={undefined} />)

  expect(queryByRole('searchbox')).toBeInstanceOf(HTMLInputElement)
  expect(queryByRole('img', { hidden: true })).toBeInstanceOf(SVGElement)

  rerender(<SearchInput before={null} />)

  expect(queryByRole('searchbox')).toBeInstanceOf(HTMLInputElement)
  expect(queryByRole('img', { hidden: true })).toBe(null)
})

test('SearchInput - triggers onSearch on Enter unless the keydown is prevented', async () => {
  const onKeyDown = vi.fn()
  const onSearch = vi.fn()

  const { getByRole } = render(
    <SearchInput
      placeholder='Search...'
      onKeyDown={onKeyDown}
      onSearch={onSearch}
    />
  )

  const input = getByRole('searchbox')

  await act(() => userEvent.type(input, 'Hello'))

  expect(input).toHaveValue('Hello')
  expect(onKeyDown).toHaveBeenCalledTimes(5)
  expect(onSearch).toHaveBeenCalledTimes(0)

  onKeyDown.mockImplementationOnce(preventDefault)
  await act(() => userEvent.type(input, '{Enter}'))
  await act(() => userEvent.type(input, '{Enter}'))

  expect(input).toHaveValue('Hello')
  expect(onKeyDown).toHaveBeenCalledTimes(7)
  expect(onSearch).toHaveBeenCalledTimes(1)
  expect(onSearch).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'keydown' }),
    'Hello'
  )
})

test('SearchInput - does not trigger onSearch during IME composition', async () => {
  const onSearch = vi.fn()

  const { getByRole } = render(<SearchInput onSearch={onSearch} />)

  const input = getByRole('searchbox')

  // The 'Enter' keydown that confirms an in-progress IME composition must
  // not trigger a search.
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })

  expect(onSearch).toHaveBeenCalledTimes(0)

  await act(() => userEvent.type(input, '{Enter}'))

  expect(onSearch).toHaveBeenCalledTimes(1)
  expect(onSearch).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'keydown' }),
    ''
  )
})
