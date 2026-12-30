import { activeAttr, focusVisibleAttr } from '#hook/accessibility/attribute.css'
import { activeSelector, disabledSelector, focusVisibleSelector } from '#theme/global.css'
import { expect, test } from 'vitest'

test('builds a focus-visible selector', () => {
  expect(focusVisibleSelector).toMatch(
    /^:where\(:focus-visible, \[data-focus-visible-\w+="true"\]\)$/
  )
  expect(focusVisibleSelector).toContain(focusVisibleAttr)
})

test('builds an active selector', () => {
  expect(activeSelector).toMatch(/^:is\(:active, \[data-active-\w+="true"\]\)$/)
  expect(activeSelector).toContain(activeAttr)
})

test('builds a disabled selector', () => {
  expect(disabledSelector).toBe(':is(:disabled, [aria-disabled="true"])')
})
