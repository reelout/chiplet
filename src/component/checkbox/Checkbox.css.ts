import { createVar, globalStyle, style, type StyleRule } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { focusRing } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

const sizeVar = createVar()

export const checkboxGroupClass = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.checkbox.group.gap,
  padding: 'unset',
  margin: 'unset',
  border: 'unset',
})

export const radioGroupClass = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.checkbox.group.gap,
  padding: 'unset',
  margin: 'unset',
  border: 'unset',
})

export const checkboxRecipe = recipe({
  base: {
    position: 'relative',
    boxSizing: 'border-box',
    display: 'inline-flex',
    flexShrink: '0',
    placeContent: 'center',
    placeItems: 'center',
    inlineSize: sizeVar,
    aspectRatio: '1 / 1',
    verticalAlign: 'top',
    color: theme.checkbox.foreground.unchecked,
    cursor: 'pointer',
    background: theme.checkbox.background,
    transition: `${theme.checkbox.transition.duration} ${theme.checkbox.transition.easing}`,
    transitionProperty: 'color, opacity',
    selectors: {
      // https://kizu.dev/label-to-input/
      '&:has(:hover, :focus-visible)': {
        color: theme.checkbox.foreground.uncheckedHover,
      },
      // https://larsmagnus.co/blog/focus-visible-within-the-missing-pseudo-class#using-has-to-emulate-focus-visible-within
      '&:has(:focus-visible)': focusRing(),
      '&:has(:active)': {
        color: theme.checkbox.foreground.uncheckedPressed,
      },
      '&:has(:indeterminate, :checked)': {
        color: theme.checkbox.foreground.checked,
      },
      '&:has(:indeterminate, :checked):where(:has(:hover, :focus-visible))': {
        color: theme.checkbox.foreground.checkedHover,
      },
      '&:has(:indeterminate, :checked):where(:has(:active))': {
        color: theme.checkbox.foreground.checkedPressed,
      },
      '&:has(:disabled)': {
        color: theme.checkbox.foreground.disabled,
        cursor: 'not-allowed',
      },
    },
  },
  variants: {
    size: {
      small: {
        vars: {
          [sizeVar]: theme.checkbox.small,
        },
      },
      medium: {
        vars: {
          [sizeVar]: theme.checkbox.medium,
        },
      },
      large: {
        vars: {
          [sizeVar]: theme.checkbox.large,
        },
      },
    },
  },
})

globalStyle(`${checkboxRecipe.classNames.base} > input`, {
  position: 'absolute',
  inset: `calc((${sizeVar} - ${theme.checkbox.target}) / 2)`,
  margin: '0',
  appearance: 'none',
  cursor: 'inherit',
  outlineColor: 'transparent',
  borderRadius: '50%',
})

export const radioRecipe = checkboxRecipe

const checkboxIconClass = style({
  position: 'absolute',
  inset: 'auto',
  inlineSize: '100%',
  color: 'inherit',
  pointerEvents: 'none',
  opacity: 0,
  transition: 'inherit',
})

const checkboxIconVisible = (): StyleRule => ({
  opacity: 1,
})

export const checkboxUncheckedIconClass = style([
  checkboxIconClass,
  {
    selectors: {
      ':not(:checked, :indeterminate) ~ &': checkboxIconVisible(),
    },
  },
])

export const checkboxIndeterminateIconClass = style([
  checkboxIconClass,
  {
    selectors: {
      ':indeterminate ~ &': checkboxIconVisible(),
    },
  },
])

export const checkboxCheckedIconClass = style([
  checkboxIconClass,
  {
    selectors: {
      ':checked ~ &': checkboxIconVisible(),
    },
  },
])

export const radioUncheckedIconClass = style([checkboxIconClass, checkboxIconVisible()])

export const radioCheckedIconClass = style([
  checkboxIconClass,
  checkboxIconVisible(),
  {
    scale: 0,
    selectors: {
      ':checked ~ &': {
        scale: 1,
      },
    },
  },
])
