import { Heading1 } from '#component/typography/Heading1'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders a level 1 heading with the heading1 typography', () => {
  const { getByRole } = render(
    <div className={themeClass}>
      <Heading1>Heading1</Heading1>
    </div>
  )

  const heading = getByRole('heading', { level: 1 })

  expect(heading).toHaveStyle({
    fontSize: '32px',
    fontStyle: 'normal',
    fontWeight: '600',
    fontVariant: 'normal',
    lineHeight: '40px',
  })

  expect(getComputedStyle(heading).fontFamily).toContain('sans-serif')
})
