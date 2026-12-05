import { style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { font } from '../../theme/font'
import { squircle } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

export const tooltipClass = style([
  squircle(theme.tooltip.radius),
  {
    boxSizing: 'border-box',
    display: 'inline-flex',
    gap: theme.tooltip.gap,
    placeItems: 'center',
    inlineSize: 'fit-content',
    blockSize: 'fit-content',
    minBlockSize: theme.tooltip.minHeight,
    padding: `${theme.tooltip.padding.block} ${theme.tooltip.padding.inline}`,
    margin: '0',
    overflow: 'visible',
    font: font(theme.tooltip.font),
    color: theme.tooltip.color,
    background: theme.tooltip.background,
    border: theme.tooltip.border,
    filter: theme.tooltip.filter,
  },
])

export const tooltipArrowRecipe = recipe({
  base: {
    position: 'absolute',
    zIndex: '-1',
    inlineSize: theme.tooltip.arrow.size,
    aspectRatio: '1 / 1',
    background: 'inherit',
    borderRadius: theme.tooltip.arrow.radius,
    transform: 'skew(15deg, 15deg)',
  },
  variants: {
    axis: {
      block: { rotate: '45deg' },
      inline: { rotate: '135deg' },
    },
  },
})
