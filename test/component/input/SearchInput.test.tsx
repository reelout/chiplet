import { inputRecipe } from '#component/input/Input.css'
import { SearchInput } from '#component/input/SearchInput'
import { FormContext } from '#hook/form/context'
import { preventDefault } from '#util/document/event'
import { fireEvent, render } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { act, type PropsWithChildren } from 'react'
import { expect, test, vi } from 'vitest'

vi.mock(import('#component/input/Input'), () => ({
  Input: () => {
    throw new Error('SearchInput must render its own input instead of composing Input')
  },
}))

test('renders the shared input root directly and forwards value changes', () => {
  const onChange = vi.fn()
  const { container, getByRole } = render(
    <SearchInput
      className='root'
      slot={{
        root: { className: 'slot-root' },
        input: { id: 'search-input' },
      }}
      onChange={onChange}
    />
  )

  const input = getByRole('searchbox')

  expect(input).toBeInstanceOf(HTMLInputElement)
  expect(input).toHaveAttribute('id', 'search-input')
  expect(input).toHaveValue('')
  expect(container.firstElementChild).toBe(input.parentElement)
  expect(input.parentElement).toHaveClass(
    inputRecipe({ variant: 'primary', size: 'medium' }),
    'slot-root',
    'root'
  )

  fireEvent.change(input, { target: { value: 'query' } })

  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ type: 'change' }), 'query')
})

test('does not forward multiple from the form context', () => {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <FormContext
        value={{
          name: 'form',
          value: { query: 'initial' },
          multiple: true,
          onChange: vi.fn(),
        }}
      >
        {children}
      </FormContext>
    )
  }

  const { getByRole } = render(<SearchInput name='query' />, { wrapper: Wrapper })
  const input = getByRole('searchbox')

  expect(input).toHaveValue('initial')
  expect(input).not.toHaveAttribute('multiple')
})

test('shows the default icon unless before is null', async () => {
  const { queryByRole, rerender } = render(null)

  rerender(<SearchInput before={undefined} />)

  expect(queryByRole('searchbox')).toBeInstanceOf(HTMLInputElement)
  expect(queryByRole('img', { hidden: true })).toBeInstanceOf(SVGElement)

  rerender(<SearchInput before={null} />)

  expect(queryByRole('searchbox')).toBeInstanceOf(HTMLInputElement)
  expect(queryByRole('img', { hidden: true })).toBe(null)
})

test('triggers onSearch on Enter unless the keydown is prevented', async () => {
  const onKeyDown = vi.fn()
  const onSearch = vi.fn()

  const { getByRole } = render(
    <SearchInput placeholder='Search...' onKeyDown={onKeyDown} onSearch={onSearch} />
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
  expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ type: 'keydown' }), 'Hello')
})

test('does not trigger onSearch during IME composition', async () => {
  const onSearch = vi.fn()

  const { getByRole } = render(<SearchInput onSearch={onSearch} />)

  const input = getByRole('searchbox')

  // The 'Enter' keydown that confirms an in-progress IME composition must
  // not trigger a search.
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })

  expect(onSearch).toHaveBeenCalledTimes(0)

  await act(() => userEvent.type(input, '{Enter}'))

  expect(onSearch).toHaveBeenCalledTimes(1)
  expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ type: 'keydown' }), '')
})
