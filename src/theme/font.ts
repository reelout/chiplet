import type { Typography } from './primitive'

export function font({
  fontFamily,
  fontSize,
  fontStyle,
  fontVariant,
  fontWeight,
  lineHeight,
}: Typography) {
  return `${fontStyle} ${fontVariant} ${fontWeight} ${fontSize}/${lineHeight} ${fontFamily}`
}
