import { activeAttr, disabledAttr, focusVisibleAttr } from '#hook/accessibility/attribute.css'
import { expect, test } from 'vitest'

test('generates a data-focus-visible attribute', () => {
  expect(focusVisibleAttr).toMatch(/^data-focus-visible-\w+$/)
})

test('generates a data-active attribute', () => {
  expect(activeAttr).toMatch(/^data-active-\w+$/)
})

test('maps disabled state to aria-disabled', () => {
  expect(disabledAttr).toBe('aria-disabled')
})
