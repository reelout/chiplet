import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import IconSet from './IconSet'

test('renders at least one icon as a list item with an svg', () => {
  const { getAllByRole } = render(<IconSet />)

  const items = getAllByRole('listitem')

  expect(items.length).toBeGreaterThan(0)
  expect(items[0]?.querySelector('svg')).not.toBeNull()
})
