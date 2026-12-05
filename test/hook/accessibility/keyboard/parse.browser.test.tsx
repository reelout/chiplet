import { parse } from '#hook/accessibility/keyboard/resolve'
import { expect, test } from 'vitest'
import { createElement } from '../../../support/createElement'
import { createKeyboardEvent as createEvent } from '../../../support/createKeyboardEvent'

test('returns horizontal navigation keys for inline orientation', () => {
  for (const [key, altKey, expected] of [
    ['Enter', false, null],
    ['Home', false, 'Home'],
    ['End', false, 'End'],
    ['PageUp', false, 'PageUp'],
    ['PageDown', false, 'PageDown'],
    ['ArrowLeft', false, 'ArrowLeft'],
    ['ArrowRight', false, 'ArrowRight'],
    ['ArrowUp', false, null],
    ['ArrowDown', false, null],
    ['ArrowLeft', true, { key: 'ArrowLeft', altKey: true }],
    ['ArrowRight', true, { key: 'ArrowRight', altKey: true }],
    ['ArrowUp', true, null],
    ['ArrowDown', true, null],
    ['0', false, { key: 'Find', detail: '0' }],
    ['1', false, { key: 'Find', detail: '1' }],
    ['a', false, { key: 'Find', detail: 'a' }],
    ['Z', false, { key: 'Find', detail: 'Z' }],
  ] as const) {
    expect(parse('inline', null, createEvent({ key, altKey }))).toEqual(expected)
  }
})

test('maps vertical arrow keys to horizontal keys for block orientation', () => {
  for (const [key, altKey, expected] of [
    ['Enter', false, null],
    ['Home', false, 'Home'],
    ['End', false, 'End'],
    ['PageUp', false, 'PageUp'],
    ['PageDown', false, 'PageDown'],
    ['ArrowLeft', false, null],
    ['ArrowRight', false, null],
    ['ArrowUp', false, 'ArrowLeft'],
    ['ArrowDown', false, 'ArrowRight'],
    ['ArrowLeft', true, null],
    ['ArrowRight', true, null],
    ['ArrowUp', true, { key: 'ArrowLeft', altKey: true }],
    ['ArrowDown', true, { key: 'ArrowRight', altKey: true }],
    ['0', false, { key: 'Find', detail: '0' }],
    ['1', false, { key: 'Find', detail: '1' }],
    ['a', false, { key: 'Find', detail: 'a' }],
    ['Z', false, { key: 'Find', detail: 'Z' }],
  ] as const) {
    expect(parse('block', null, createEvent({ key, altKey }))).toEqual(expected)
  }
})

test('accepts horizontal and vertical arrow keys for both orientation', () => {
  for (const [key, altKey, expected] of [
    ['Enter', false, null],
    ['Home', false, 'Home'],
    ['End', false, 'End'],
    ['PageUp', false, 'PageUp'],
    ['PageDown', false, 'PageDown'],
    ['ArrowLeft', false, 'ArrowLeft'],
    ['ArrowRight', false, 'ArrowRight'],
    ['ArrowUp', false, 'ArrowUp'],
    ['ArrowDown', false, 'ArrowDown'],
    ['ArrowLeft', true, { key: 'ArrowLeft', altKey: true }],
    ['ArrowRight', true, { key: 'ArrowRight', altKey: true }],
    ['ArrowUp', true, { key: 'ArrowUp', altKey: true }],
    ['ArrowDown', true, { key: 'ArrowDown', altKey: true }],
    ['0', false, { key: 'Find', detail: '0' }],
    ['1', false, { key: 'Find', detail: '1' }],
    ['a', false, { key: 'Find', detail: 'a' }],
    ['Z', false, { key: 'Find', detail: 'Z' }],
  ] as const) {
    expect(parse('both', null, createEvent({ key, altKey }))).toEqual(expected)
  }
})

test('swaps left and right arrows for inline orientation in RTL', () => {
  const target = document.createElement('div')
  target.dir = 'rtl'
  document.body.appendChild(target)

  for (const [key, altKey, expected] of [
    ['Enter', false, null],
    ['Home', false, 'Home'],
    ['End', false, 'End'],
    ['PageUp', false, 'PageUp'],
    ['PageDown', false, 'PageDown'],
    ['ArrowLeft', false, 'ArrowRight'],
    ['ArrowRight', false, 'ArrowLeft'],
    ['ArrowUp', false, null],
    ['ArrowDown', false, null],
    ['ArrowLeft', true, { key: 'ArrowRight', altKey: true }],
    ['ArrowRight', true, { key: 'ArrowLeft', altKey: true }],
    ['ArrowUp', true, null],
    ['ArrowDown', true, null],
    ['0', false, { key: 'Find', detail: '0' }],
    ['1', false, { key: 'Find', detail: '1' }],
    ['a', false, { key: 'Find', detail: 'a' }],
    ['Z', false, { key: 'Find', detail: 'Z' }],
  ] as const) {
    expect(parse('inline', target, createEvent({ key, altKey }))).toEqual(expected)
  }
})

test('swaps vertical arrows for block orientation in RTL', () => {
  const target = document.createElement('div')
  target.dir = 'rtl'
  document.body.appendChild(target)

  for (const [key, altKey, expected] of [
    ['Enter', false, null],
    ['Home', false, 'Home'],
    ['End', false, 'End'],
    ['PageUp', false, 'PageUp'],
    ['PageDown', false, 'PageDown'],
    ['ArrowLeft', false, null],
    ['ArrowRight', false, null],
    ['ArrowUp', false, 'ArrowRight'],
    ['ArrowDown', false, 'ArrowLeft'],
    ['ArrowLeft', true, null],
    ['ArrowRight', true, null],
    ['ArrowUp', true, { key: 'ArrowRight', altKey: true }],
    ['ArrowDown', true, { key: 'ArrowLeft', altKey: true }],
    ['0', false, { key: 'Find', detail: '0' }],
    ['1', false, { key: 'Find', detail: '1' }],
    ['a', false, { key: 'Find', detail: 'a' }],
    ['Z', false, { key: 'Find', detail: 'Z' }],
  ] as const) {
    expect(parse('block', target, createEvent({ key, altKey }))).toEqual(expected)
  }
})

test('swaps left and right arrows for both orientation in RTL', () => {
  const target = document.createElement('div')
  target.dir = 'rtl'
  document.body.appendChild(target)

  for (const [key, altKey, expected] of [
    ['Enter', false, null],
    ['Home', false, 'Home'],
    ['End', false, 'End'],
    ['PageUp', false, 'PageUp'],
    ['PageDown', false, 'PageDown'],
    ['ArrowLeft', false, 'ArrowRight'],
    ['ArrowRight', false, 'ArrowLeft'],
    ['ArrowUp', false, 'ArrowUp'],
    ['ArrowDown', false, 'ArrowDown'],
    ['ArrowLeft', true, { key: 'ArrowRight', altKey: true }],
    ['ArrowRight', true, { key: 'ArrowLeft', altKey: true }],
    ['ArrowUp', true, { key: 'ArrowUp', altKey: true }],
    ['ArrowDown', true, { key: 'ArrowDown', altKey: true }],
    ['0', false, { key: 'Find', detail: '0' }],
    ['1', false, { key: 'Find', detail: '1' }],
    ['a', false, { key: 'Find', detail: 'a' }],
    ['Z', false, { key: 'Find', detail: 'Z' }],
  ] as const) {
    expect(parse('both', target, createEvent({ key, altKey }))).toEqual(expected)
  }
})

test('returns Find for printable keys outside editable text controls', () => {
  for (const [tagName, attributes, expected] of [
    ['div', {}, 'Find'],
    ['span', {}, 'Find'],
    ['button', {}, 'Find'],
    ['input', {}, null],
    ['textarea', {}, null],
    ['div', { contentEditable: 'true' }, null],
    ['span', { contentEditable: 'true' }, null],
    ['input', { readOnly: true }, 'Find'],
    ['textarea', { readOnly: true }, 'Find'],
  ] as const) {
    for (const [direction, isRTL] of [
      ['inline', false],
      ['block', false],
      ['both', false],
      ['inline', true],
      ['block', true],
      ['both', true],
    ] as const) {
      const target = createElement(tagName, attributes)
      target.dir = isRTL ? 'rtl' : 'ltr'
      document.body.appendChild(target)

      for (const key of ['0', '1', 'a', 'Z'] as const) {
        expect(parse(direction, null, createEvent({ target, key }))).toEqual(
          expected && { key: expected, detail: key }
        )
      }
    }
  }
})
