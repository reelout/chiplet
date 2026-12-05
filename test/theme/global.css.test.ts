import {
  VirtualActive,
  VirtualActiveSelector,
  VirtualDisabled,
  VirtualDisabledSelector,
  VirtualFocus,
  VirtualFocusSelector,
  highlightName,
} from '#theme/global.css'
import { expect, test } from 'vitest'

test('builds a prefixed highlight name', () => {
  expect(highlightName).toMatch(/^highlight-\w+$/)
})

test('builds a data-focus-visible attribute and a matching true selector', () => {
  expect(VirtualFocus).toMatch(/^data-focus-visible-\w+$/)
  expect(VirtualFocusSelector).toMatch(/^\[data-focus-visible-\w+="true"\]$/)
})

test('builds a data-active attribute and a matching true selector', () => {
  expect(VirtualActive).toMatch(/^data-active-\w+$/)
  expect(VirtualActiveSelector).toMatch(/^\[data-active-\w+="true"\]$/)
})

test('maps disabled state to the aria-disabled attribute and its true selector', () => {
  expect(VirtualDisabled).toBe('aria-disabled')
  expect(VirtualDisabledSelector).toBe('[aria-disabled="true"]')
})
