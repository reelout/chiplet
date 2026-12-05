import { recipe } from '@vanilla-extract/recipes'
import { font } from '../../theme/font'
import { stretch } from '../../theme/global.css'
import { squircle } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

export const dialogRecipe = recipe({
  base: [
    squircle(theme.dialog.radius),
    {
      boxSizing: 'border-box',
      maxInlineSize: `calc(100% - 2 * ${theme.dialog.gutter})`,
      maxBlockSize: `calc(100% - 2 * ${theme.dialog.gutter})`,
      padding: '0',
      margin: 'auto',
      overflow: 'clip auto',
      font: font(theme.typography.body.medium),
      color: theme.dialog.color,
      background: theme.dialog.background,
      border: 'none',
      boxShadow: theme.dialog.shadow,
      transform: 'none',
      transition: theme.dialog.motion.enter,
      transitionProperty: `background-color, opacity, transform, display, overlay`,
      '::backdrop': {
        background: theme.dialog.backdrop.background,
        backdropFilter: theme.dialog.backdrop.filter,
        transition: theme.dialog.backdrop.motion.enter,
        transitionProperty: 'background-color, display, overlay',
      },
      // https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style
      '@starting-style': {
        opacity: 0,
        transform: 'none',
        '::backdrop': {
          background: 'none',
        },
      },
    },
  ],
  variants: {
    size: {
      auto: {
        inlineSize: 'fit-content',
      },
      small: {
        inlineSize: theme.dialog.size.small,
      },
      medium: {
        inlineSize: theme.dialog.size.medium,
      },
      large: {
        inlineSize: theme.dialog.size.large,
      },
      stretch: {
        inlineSize: stretch,
      },
    },
  },
})
