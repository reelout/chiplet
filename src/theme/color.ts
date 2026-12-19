export const WHITE = 'oklch(1 0 0)'
export const BLACK = 'oklch(0 0 0)'
export const TRANSPARENT = 'oklch(0 0 0 / 0%)'
export const BASE_COLOR = 'oklch(0.5499 0.2071 264.82)' // #3364E8 contrast ratio on white = 5.08

const WCAG_CONTRAST_RATIO = 4.5

/**
 * - https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color
 * - https://drafts.csswg.org/css-color-6/#funcdef-contrast-color
 */
export function contrastColor(
  background: string,
  foreground: readonly string[],
  targetContrast = WCAG_CONTRAST_RATIO
) {
  const WHITE_HEX = '#FFFFFF'
  const BLACK_HEX = '#000000'

  let currentColor = WHITE_HEX
  let currentContrast = Number.NEGATIVE_INFINITY

  for (const color of foreground.concat(WHITE_HEX, BLACK_HEX)) {
    const contrast = contrastRatio(color, background)

    if (contrast >= targetContrast) {
      currentColor = color
      break
    }

    if (contrast > currentContrast) {
      currentContrast = contrast
      currentColor = color
    }
  }

  return currentColor
}

/**
 * - https://www.w3.org/TR/UNDERSTANDING-WCAG20/visual-audio-contrast-contrast.html#contrast-ratiodef
 * - https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast
 */
export function contrastRatio(foreground: string, background: string) {
  let L1 = relativeLuminance(rgbaToRgb(foreground, background))
  let L2 = relativeLuminance(background)
  ;[L1, L2] = [Math.max(L1, L2), Math.min(L1, L2)]
  return (L1 + 0.05) / (L2 + 0.05)
}

/**
 * https://www.w3.org/TR/2008/REC-WCAG20-20081211/#relativeluminancedef
 */
function relativeLuminance(color: string) {
  const hex = color.slice(1)
  const R = sRGB(hex.slice(0, 2))
  const G = sRGB(hex.slice(2, 4))
  const B = sRGB(hex.slice(4, 6))
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

function sRGB(hex: string) {
  const value = hexToDec(hex) / 255
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

// https://stackoverflow.com/a/21576659
export function rgbaToRgb(foreground: string, background: string) {
  const hex1 = foreground.slice(1)
  const hex2 = background.slice(1)

  let alpha = hexToDec(hex1.slice(6, 8)) / 255

  if (Number.isNaN(alpha)) alpha = 1

  return [
    '#',
    decToHex(
      Math.round(alpha * hexToDec(hex1.slice(0, 2)) + (1 - alpha) * hexToDec(hex2.slice(0, 2)))
    ),
    decToHex(
      Math.round(alpha * hexToDec(hex1.slice(2, 4)) + (1 - alpha) * hexToDec(hex2.slice(2, 4)))
    ),
    decToHex(
      Math.round(alpha * hexToDec(hex1.slice(4, 6)) + (1 - alpha) * hexToDec(hex2.slice(4, 6)))
    ),
  ].join('')
}

function hexToDec(hex: string) {
  return Number.parseInt(hex, 16)
}

function decToHex(dec: number) {
  return dec.toString(16).padStart(2, '0')
}

export function mix<T extends string, U extends string>(color1: T, color2: U) {
  return `color-mix(in oklch, ${color1}, ${color2})` as const
}

export function tint<T extends string, U extends number>(color: T, percent: U) {
  return `color-mix(in oklch, ${color}, white ${percent}%)` as const
}

export function shade<T extends string, U extends number>(color: T, percent: U) {
  return `color-mix(in oklch, ${color}, black ${percent}%)` as const
}

export function tone<T extends string, U extends number>(color: T, percent: U) {
  return `color-mix(in oklch, ${color}, gray ${percent}%)` as const
}

/**
 * - https://developer.chrome.com/blog/css-relative-color-syntax#adjust_opacity_a_color
 * - https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors
 */
export function opacity<T extends string, U extends number>(color: T, percent: U) {
  return `color-mix(in oklch, ${color} ${percent}%, transparent)` as const
}

export function complement<T extends string>(color: T) {
  return `hsl(from ${color} calc(h + 180) s l)` as const
}
