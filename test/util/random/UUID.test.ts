import { UUID } from '#util/random/UUID'
import { expect, test } from 'vitest'

test('returns a lowercase hyphenated UUID matching the v1-v5 pattern', () => {
  expect(UUID()).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
  )
})
