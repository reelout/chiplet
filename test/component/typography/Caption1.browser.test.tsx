import { Caption1 } from '#component/typography/Caption1'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders text with the caption medium typography', () => {
  const { getByText } = render(
    <div className={themeClass}>
      <Caption1>Caption1</Caption1>
    </div>
  )

  const caption = getByText('Caption1')

  expect(caption).toHaveStyle({
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '600',
    fontVariant: 'normal',
    lineHeight: '20px',
  })

  expect(getComputedStyle(caption).fontFamily).toContain('sans-serif')
})
