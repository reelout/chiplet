import { Body3 } from '#component/typography/Body3'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders text with the body small typography', () => {
  const { getByText } = render(
    <div className={themeClass}>
      <Body3>Body3</Body3>
    </div>
  )

  const body = getByText('Body3')

  expect(body).toHaveStyle({
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '400',
    fontVariant: 'normal',
    lineHeight: '16px',
  })

  expect(getComputedStyle(body).fontFamily).toContain('sans-serif')
})
