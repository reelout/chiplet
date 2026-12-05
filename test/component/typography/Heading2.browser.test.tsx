import { Heading2 } from '#component/typography/Heading2'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders a level 2 heading with the heading2 typography', () => {
  const { getByRole } = render(
    <div className={themeClass}>
      <Heading2>Heading2</Heading2>
    </div>
  )

  const heading = getByRole('heading', { level: 2 })

  expect(heading).toHaveStyle({
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: '600',
    fontVariant: 'normal',
    lineHeight: '32px',
  })

  expect(getComputedStyle(heading).fontFamily).toContain('sans-serif')
})
