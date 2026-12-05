import { lightDarkColorSchemeClass } from '#theme/global.css'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

test("opts into the 'light dark' scheme without the global container class", () => {
  const { getByTestId } = render(
    <>
      <div data-testid='plain' />
      <div data-testid='container' className={lightDarkColorSchemeClass} />
    </>
  )

  expect(getComputedStyle(getByTestId('plain')).colorScheme).toBe('normal')
  expect(getComputedStyle(getByTestId('container')).colorScheme).toBe('light dark')
})
