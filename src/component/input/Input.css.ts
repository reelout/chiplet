import { createVar, globalStyle, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { stretch } from '../../theme/global.css'
import { font } from '../../theme/font'
import { focusRing, squircle } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

const gapVar = createVar()
const paddingInlineVar = createVar()
const iconSizeVar = createVar()
const colorVar = createVar()
const colorReadOnlyVar = createVar()
const colorDisabledVar = createVar()
const backgroundVar = createVar()
const backgroundHoverVar = createVar()
const backgroundFocusVar = createVar()
const backgroundReadOnlyVar = createVar()
const backgroundDisabledVar = createVar()
const borderColorVar = createVar()
const borderColorHoverVar = createVar()
const borderColorFocusVar = createVar()
const borderColorReadOnlyVar = createVar()
const borderColorErrorVar = createVar()
const borderColorDisabledVar = createVar()

export const inputRecipe = recipe({
  base: {
    boxSizing: 'border-box',
    display: 'flex',
    placeItems: 'center',
    color: colorVar,
    background: backgroundVar,
    border: `${theme.input.border.width} ${theme.input.border.style}`,
    borderColor: borderColorVar,
    transition: `${theme.input.transition.duration} ${theme.input.transition.easing}`,
    transitionProperty: 'color, background-color, border-color',
    ':hover': {
      vars: {
        [backgroundVar]: backgroundHoverVar,
        [borderColorVar]: borderColorHoverVar,
      },
    },
    ':focus-within': {
      vars: {
        [backgroundVar]: backgroundFocusVar,
        [borderColorVar]: borderColorFocusVar,
      },
    },
    '@media': {
      '(forced-colors: none)': {
        selectors: {
          '&:has(> input:focus-visible)': focusRing(),
        },
      },
    },
    selectors: {
      '&:has(> input[readonly]:enabled)': {
        vars: {
          [colorVar]: colorReadOnlyVar,
          [backgroundVar]: backgroundReadOnlyVar,
          [borderColorVar]: borderColorReadOnlyVar,
        },
        borderStyle: 'dashed',
      },
      '&:has(> input[aria-invalid]:not([aria-invalid="false"]):enabled)': {
        vars: {
          [borderColorVar]: borderColorErrorVar,
        },
        borderStyle: 'dashed',
      },
      '&:has(> input:disabled)': {
        vars: {
          [colorVar]: colorDisabledVar,
          [backgroundVar]: backgroundDisabledVar,
          [borderColorVar]: borderColorDisabledVar,
        },
      },
    },
  },
  variants: {
    variant: {
      primary: {
        vars: {
          [colorVar]: theme.input.primary.color,
          [colorReadOnlyVar]: theme.input.primary.colorReadOnly,
          [colorDisabledVar]: theme.input.primary.colorDisabled,
          [backgroundVar]: theme.input.primary.background,
          [backgroundHoverVar]: theme.input.primary.backgroundHover,
          [backgroundFocusVar]: theme.input.primary.backgroundFocus,
          [backgroundReadOnlyVar]: theme.input.primary.backgroundReadOnly,
          [backgroundDisabledVar]: theme.input.primary.backgroundDisabled,
          [borderColorVar]: theme.input.primary.border,
          [borderColorHoverVar]: theme.input.primary.borderHover,
          [borderColorFocusVar]: theme.input.primary.borderFocus,
          [borderColorReadOnlyVar]: theme.input.primary.borderReadOnly,
          [borderColorErrorVar]: theme.input.primary.borderError,
          [borderColorDisabledVar]: theme.input.primary.borderDisabled,
        },
      },
      secondary: {
        vars: {
          [colorVar]: theme.input.secondary.color,
          [colorReadOnlyVar]: theme.input.secondary.colorReadOnly,
          [colorDisabledVar]: theme.input.secondary.colorDisabled,
          [backgroundVar]: theme.input.secondary.background,
          [backgroundHoverVar]: theme.input.secondary.backgroundHover,
          [backgroundFocusVar]: theme.input.secondary.backgroundFocus,
          [backgroundReadOnlyVar]: theme.input.secondary.backgroundReadOnly,
          [backgroundDisabledVar]: theme.input.secondary.backgroundDisabled,
          [borderColorVar]: theme.input.secondary.border,
          [borderColorHoverVar]: theme.input.secondary.borderHover,
          [borderColorFocusVar]: theme.input.secondary.borderFocus,
          [borderColorReadOnlyVar]: theme.input.secondary.borderReadOnly,
          [borderColorErrorVar]: theme.input.secondary.borderError,
          [borderColorDisabledVar]: theme.input.secondary.borderDisabled,
        },
      },
    },
    size: {
      small: [
        squircle(theme.input.small.radius),
        {
          vars: {
            [gapVar]: theme.input.small.gap,
            [paddingInlineVar]: theme.input.small.padding,
            [iconSizeVar]: theme.input.small.icon,
          },
          blockSize: theme.input.small.height,
          font: font(theme.input.small.font),
        },
      ],
      medium: [
        squircle(theme.input.medium.radius),
        {
          vars: {
            [gapVar]: theme.input.medium.gap,
            [paddingInlineVar]: theme.input.medium.padding,
            [iconSizeVar]: theme.input.medium.icon,
          },
          blockSize: theme.input.medium.height,
          font: font(theme.input.medium.font),
        },
      ],
      large: [
        squircle(theme.input.large.radius),
        {
          vars: {
            [gapVar]: theme.input.large.gap,
            [paddingInlineVar]: theme.input.large.padding,
            [iconSizeVar]: theme.input.large.icon,
          },
          blockSize: theme.input.large.height,
          font: font(theme.input.large.font),
        },
      ],
    },
  },
})

globalStyle(`${inputRecipe.classNames.base} > input`, {
  boxSizing: 'border-box',
  flex: '1',
  minInlineSize: '0', // https://stackoverflow.com/questions/48776966/input-doesnt-respect-flex-container-width
  blockSize: stretch,
  paddingBlock: '0',
  paddingInline: paddingInlineVar,
  font: 'inherit',
  color: 'inherit',
  letterSpacing: 'inherit',
  outlineColor: 'transparent', // https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/#:~:text=outline
  background: 'none',
  border: '0',
  '@media': {
    '(forced-colors: none)': {
      // 'outline-width: 0' still lets Chromium paint its 'auto' focus ring
      // outside the input, where it covers the wrapper border.
      outlineStyle: 'none',
    },
  },
})

globalStyle(`${inputRecipe.classNames.base} > input::placeholder`, {
  color: theme.input.placeholder,
})

globalStyle(`${inputRecipe.classNames.base}:has(> input:disabled) > input::placeholder`, {
  color: colorVar,
})

globalStyle(`${inputRecipe.classNames.base} > :not(style) ~ input`, {
  paddingInlineStart: gapVar,
})

globalStyle(`${inputRecipe.classNames.base} > input:not(:last-child)`, {
  paddingInlineEnd: gapVar,
})

export const inputBeforeClass = style({
  marginInlineStart: gapVar,
})

export const inputAfterClass = style({
  marginInlineStart: `calc(${gapVar} - ${paddingInlineVar})`,
  marginInlineEnd: gapVar,
})

export const searchInputBeforeClass = style({
  fontSize: iconSizeVar,
  color: theme.input.before,
})
