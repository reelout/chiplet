import { VirtualActive, VirtualDisabled, VirtualFocus } from '#hook/accessibility/attribute.css'
import { expect, test } from 'vitest'

test('generates a data-focus-visible attribute', () => {
  expect(VirtualFocus).toMatch(/^data-focus-visible-\w+$/)
})

test('generates a data-active attribute', () => {
  expect(VirtualActive).toMatch(/^data-active-\w+$/)
})

test('maps disabled state to aria-disabled', () => {
  expect(VirtualDisabled).toBe('aria-disabled')
})
