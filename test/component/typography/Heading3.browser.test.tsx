import { Heading3 } from '#component/typography/Heading3'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders a level 3 heading with the heading3 typography', () => {
  const { getByRole } = render(
    <div className={themeClass}>
      <Heading3>Heading3</Heading3>
    </div>
  )

  const heading = getByRole('heading', { level: 3 })

  expect(heading).toHaveStyle({
    fontSize: '20px',
    fontStyle: 'normal',
    fontWeight: '600',
    fontVariant: 'normal',
    lineHeight: '28px',
  })

  expect(getComputedStyle(heading).fontFamily).toContain('sans-serif')
})
