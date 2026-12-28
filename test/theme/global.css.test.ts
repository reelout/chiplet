import { VirtualActive, VirtualFocus } from '#hook/accessibility/attribute.css'
import {
  VirtualActiveSelector,
  VirtualDisabledSelector,
  VirtualFocusSelector,
} from '#theme/global.css'
import { expect, test } from 'vitest'

test('builds a focus-visible attribute selector', () => {
  expect(VirtualFocusSelector).toBe(`[${VirtualFocus}="true"]`)
})

test('builds an active attribute selector', () => {
  expect(VirtualActiveSelector).toBe(`[${VirtualActive}="true"]`)
})

test('maps disabled state to the aria-disabled attribute', () => {
  expect(VirtualDisabledSelector).toBe('[aria-disabled="true"]')
})
