import { Body1 } from '#component/typography/Body1'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders text with the body large typography', () => {
  const { getByText } = render(
    <div className={themeClass}>
      <Body1>Body1</Body1>
    </div>
  )

  const body = getByText('Body1')

  expect(body).toHaveStyle({
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    fontVariant: 'normal',
    lineHeight: '24px',
  })

  expect(getComputedStyle(body).fontFamily).toContain('sans-serif')
})
