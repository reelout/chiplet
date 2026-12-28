import { highlightName } from '#hook/document/useHighlight.css'
import { expect, test } from 'vitest'

test('generates a prefixed highlight name', () => {
  expect(highlightName).toMatch(/^highlight-\w+$/)
})
