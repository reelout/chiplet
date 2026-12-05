import { kebabCase } from '#util/string/kebabCase'
import { expect, expectTypeOf, test } from 'vitest'

test('converts camel case, acronyms, and whitespace to lowercase kebab case', () => {
  expect(kebabCase('')).toBe('')
  expect(kebabCase('ab aBb c1CdEE2EEe')).toBe('ab-a-bb-c1-cd-ee2-e-ee')
  expect(kebabCase('HTML5')).toBe('html5')
  expect(kebabCase('DOMParser')).toBe('dom-parser')
  expect(kebabCase('SVG2PNG')).toBe('svg2-png')
  expect(kebabCase('p2pNetwork')).toBe('p2p-network')
  expect(kebabCase('  foo   bar  ')).toBe('foo-bar')
  expect(kebabCase('\tfoo\nbar\r\nbaz')).toBe('foo-bar-baz')
  expect(kebabCase('   ')).toBe('')
  expect(kebabCase('A')).toBe('a')
  expect(kebabCase('123')).toBe('123')
  expect(kebabCase('PascalCase')).toBe('pascal-case')
  expect(kebabCase('ABc')).toBe('a-bc')
  expect(kebabCase('foo-Bar')).toBe('foo-bar')
  expect(kebabCase('foo_Bar')).toBe('foo_bar')
})

test('maps literal inputs to literal kebab-case types and keeps widened strings as string', () => {
  expectTypeOf(kebabCase('')).toEqualTypeOf<''>()
  expectTypeOf(kebabCase('ab aBb c1CdEE2EEe')).toEqualTypeOf<'ab-a-bb-c1-cd-ee2-e-ee'>()
  expectTypeOf(kebabCase('HTML5')).toEqualTypeOf<'html5'>()
  expectTypeOf(kebabCase('DOMParser')).toEqualTypeOf<'dom-parser'>()
  expectTypeOf(kebabCase('SVG2PNG')).toEqualTypeOf<'svg2-png'>()
  expectTypeOf(kebabCase('p2pNetwork')).toEqualTypeOf<'p2p-network'>()
  expectTypeOf(kebabCase('' as string)).toEqualTypeOf<string>()
  expectTypeOf(kebabCase('  foo   bar  ')).toEqualTypeOf<'foo-bar'>()
  expectTypeOf(kebabCase('\tfoo\nbar\r\nbaz')).toEqualTypeOf<'foo-bar-baz'>()
  expectTypeOf(kebabCase('   ')).toEqualTypeOf<''>()
  expectTypeOf(kebabCase('A')).toEqualTypeOf<'a'>()
  expectTypeOf(kebabCase('123')).toEqualTypeOf<'123'>()
  expectTypeOf(kebabCase('PascalCase')).toEqualTypeOf<'pascal-case'>()
  expectTypeOf(kebabCase('ABc')).toEqualTypeOf<'a-bc'>()
  expectTypeOf(kebabCase('foo-Bar')).toEqualTypeOf<'foo-bar'>()
  expectTypeOf(kebabCase('foo_Bar')).toEqualTypeOf<'foo_bar'>()
  expectTypeOf(kebabCase('fooBar' as 'fooBar' | 'DOMParser')).toEqualTypeOf<
    'foo-bar' | 'dom-parser'
  >()
})
