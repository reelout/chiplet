import { Heading4 } from '#component/typography/Heading4'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders a level 4 heading with the heading4 typography', () => {
  const { getByRole } = render(
    <div className={themeClass}>
      <Heading4>Heading4</Heading4>
    </div>
  )

  const heading = getByRole('heading', { level: 4 })

  expect(heading).toHaveStyle({
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '600',
    fontVariant: 'normal',
    lineHeight: '24px',
  })

  expect(getComputedStyle(heading).fontFamily).toContain('sans-serif')
})
