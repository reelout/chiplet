import { Body2 } from '#component/typography/Body2'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders text with the body medium typography', () => {
  const { getByText } = render(
    <div className={themeClass}>
      <Body2>Body2</Body2>
    </div>
  )

  const body = getByText('Body2')

  expect(body).toHaveStyle({
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    fontVariant: 'normal',
    lineHeight: '20px',
  })

  expect(getComputedStyle(body).fontFamily).toContain('sans-serif')
})
