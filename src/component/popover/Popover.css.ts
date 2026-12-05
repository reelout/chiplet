import { createVar } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { font } from '../../theme/font'
import { squircle } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

const enterTranslateVar = createVar()

export const popoverRecipe = recipe({
  base: [
    squircle(theme.popover.radius),
    {
      boxSizing: 'border-box',
      padding: '0',
      margin: '0',
      overflow: 'clip auto',
      font: font(theme.typography.body.medium),
      color: theme.popover.color,
      background: theme.popover.background,
      border: `${theme.popover.border.width} ${theme.popover.border.style} ${theme.popover.border.color}`,
      boxShadow: theme.popover.shadow,
      transform: 'none',
      transition: theme.popover.motion.enter,
      transitionProperty: `background-color, opacity, transform, display, overlay`,
      '@starting-style': {
        opacity: 0,
        // Do not set the CSS 'translate' property here;
        // it is controlled by the 'usePositioning' hook.
        transform: `${enterTranslateVar} scale(0.95)`,
      },
    },
  ],
  variants: {
    position: {
      'above': {
        vars: {
          [enterTranslateVar]: `translateY(${theme.popover.offset})`,
        },
        transformOrigin: '50% 100%',
      },
      'above-start': {
        vars: {
          [enterTranslateVar]: `translateY(${theme.popover.offset})`,
        },
        transformOrigin: '0% 100%',
      },
      'above-end': {
        vars: {
          [enterTranslateVar]: `translateY(${theme.popover.offset})`,
        },
        transformOrigin: '100% 100%',
      },
      'below': {
        vars: {
          [enterTranslateVar]: `translateY(calc(-1 * ${theme.popover.offset}))`,
        },
        transformOrigin: '50% 0%',
      },
      'below-start': {
        vars: {
          [enterTranslateVar]: `translateY(calc(-1 * ${theme.popover.offset}))`,
        },
        transformOrigin: '0% 0%',
      },
      'below-end': {
        vars: {
          [enterTranslateVar]: `translateY(calc(-1 * ${theme.popover.offset}))`,
        },
        transformOrigin: '100% 0%',
      },
      'before': {
        vars: {
          [enterTranslateVar]: `translateX(${theme.popover.offset})`,
        },
        transformOrigin: '100% 50%',
      },
      'before-start': {
        vars: {
          [enterTranslateVar]: `translateX(${theme.popover.offset})`,
        },
        transformOrigin: '100% 0%',
      },
      'before-end': {
        vars: {
          [enterTranslateVar]: `translateX(${theme.popover.offset})`,
        },
        transformOrigin: '100% 100%',
      },
      'after': {
        vars: {
          [enterTranslateVar]: `translateX(calc(-1 * ${theme.popover.offset}))`,
        },
        transformOrigin: '0% 50%',
      },
      'after-start': {
        vars: {
          [enterTranslateVar]: `translateX(calc(-1 * ${theme.popover.offset}))`,
        },
        transformOrigin: '0% 0%',
      },
      'after-end': {
        vars: {
          [enterTranslateVar]: `translateX(calc(-1 * ${theme.popover.offset}))`,
        },
        transformOrigin: '0% 100%',
      },
    },
  },
})
