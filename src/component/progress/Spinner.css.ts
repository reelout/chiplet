import { keyframes } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { theme } from '../../theme/theme.css'

const spinnerKeyframes = keyframes({
  '0%': {
    clipPath: `polygon(50% 50%, 0% 0%, 50% 0%, 50% 0%, 50% 0%, 50% 0%, 50% 0%, 50% 0%, 50% 0%)`,
    rotate: '0deg',
  },
  '20%': {
    clipPath: `polygon(50% 50%, 0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%)`,
  },
  '30%': {
    clipPath: `polygon(50% 50%, 0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 50% 100%, 50% 100%)`,
  },
  '40%': {
    clipPath: `polygon(50% 50%, 0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)`,
  },
  '50%': {
    clipPath: `polygon(50% 50%, 50% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)`,
  },
  '60%': {
    clipPath: `polygon(50% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)`,
  },
  '70%': {
    clipPath: `polygon(50% 50%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 0% 100%, 0% 50%)`,
  },
  '80%': {
    clipPath: `polygon(50% 50%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 50%)`,
  },
  '90%': {
    clipPath: `polygon(50% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%)`,
    rotate: '360deg',
  },
  '100%': {
    clipPath: `polygon(50% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%, 0% 50%)`,
  },
})

export const spinnerRecipe = recipe({
  base: {
    boxSizing: 'border-box',
    display: 'block',
    aspectRatio: '1 / 1',
    color: theme.spinner.color,
    borderColor: 'currentcolor',
    borderStyle: 'solid',
    borderRadius: '50%',
    animation: `${theme.spinner.animation.duration} ${theme.spinner.animation.easing} infinite ${spinnerKeyframes}`,
  },
  variants: {
    size: {
      small: {
        inlineSize: theme.spinner.small.size,
        borderWidth: theme.spinner.small.strokeWidth,
      },
      medium: {
        inlineSize: theme.spinner.medium.size,
        borderWidth: theme.spinner.medium.strokeWidth,
      },
      large: {
        inlineSize: theme.spinner.large.size,
        borderWidth: theme.spinner.large.strokeWidth,
      },
    },
  },
})
