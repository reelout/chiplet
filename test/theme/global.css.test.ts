import {
  VirtualActiveSelector,
  VirtualDisabledSelector,
  VirtualFocusSelector,
} from '#theme/global.css'
import { expect, test } from 'vitest'

test('builds a focus-visible attribute selector', () => {
  expect(VirtualFocusSelector).toMatch(/^\[data-focus-visible-\w+="true"\]$/)
})

test('builds an active attribute selector', () => {
  expect(VirtualActiveSelector).toMatch(/^\[data-active-\w+="true"\]$/)
})

test('maps disabled state to the aria-disabled attribute', () => {
  expect(VirtualDisabledSelector).toBe('[aria-disabled="true"]')
})
