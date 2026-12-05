import { Caption2 } from '#component/typography/Caption2'
import { themeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders text with the caption small typography', () => {
  const { getByText } = render(
    <div className={themeClass}>
      <Caption2>Caption2</Caption2>
    </div>
  )

  const caption = getByText('Caption2')

  expect(caption).toHaveStyle({
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '600',
    fontVariant: 'normal',
    lineHeight: '16px',
  })

  expect(getComputedStyle(caption).fontFamily).toContain('sans-serif')
})
