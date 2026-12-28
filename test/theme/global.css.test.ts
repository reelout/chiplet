import { VirtualActive, VirtualFocus } from '#hook/accessibility/attribute.css'
import {
  VirtualActiveSelector,
  VirtualDisabledSelector,
  VirtualFocusSelector,
} from '#theme/global.css'
import { expect, test } from 'vitest'

test('builds a focus-visible attribute selector', () => {
  expect(VirtualFocusSelector).toMatch(/^\[data-focus-visible-\w+="true"\]$/)
  expect(VirtualFocusSelector).toContain(VirtualFocus)
})

test('builds an active attribute selector', () => {
  expect(VirtualActiveSelector).toMatch(/^\[data-active-\w+="true"\]$/)
  expect(VirtualActiveSelector).toContain(VirtualActive)
})

test('builds an aria-disabled attribute selector', () => {
  expect(VirtualDisabledSelector).toBe('[aria-disabled="true"]')
})
