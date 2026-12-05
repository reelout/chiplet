import { style } from '@vanilla-extract/css'

export const headerClass = style({
  display: 'flex',
  gap: '0.75rem',
})

export const navClass = style({
  display: 'flex',
  gap: 'inherit',
  ':empty': {
    display: 'none',
  },
})
