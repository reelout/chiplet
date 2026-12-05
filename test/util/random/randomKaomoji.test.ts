import { randomKaomoji } from '#util/random/randomKaomoji'
import { expect, test } from 'vitest'

test('returns a non-empty string without surrounding whitespace', () => {
  expect(randomKaomoji()).toMatch(/^(\S|\S.*\S)$/)
})
