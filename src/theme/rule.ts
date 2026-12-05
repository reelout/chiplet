import type { StyleRule } from '@vanilla-extract/css'
import { theme } from './theme'

export const circle = (): StyleRule => ({
  borderRadius: theme.radius.full,
})

export const focusRing = ({
  color = theme.focus.indicator.color.default,
}: {
  color?: string | undefined
} = {}): StyleRule => ({
  outline: `${theme.focus.indicator.width} ${theme.focus.indicator.style} ${color}`,
  outlineOffset: theme.focus.indicator.offset,
})

export const squircle = (radius: string): StyleRule => ({
  borderRadius: radius,
  '@supports': {
    '(corner-shape: squircle)': {
      borderRadius: `calc(${radius} * 2)`,
      cornerShape: 'squircle',
    },
  },
})
