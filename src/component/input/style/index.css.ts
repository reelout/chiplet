import { createVar, globalStyle, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { radiusVar, SquircleStyle, stretch } from '../../../theme/global.css'
import { theme } from '../../../theme/theme'

const gap = createVar()
const height = createVar()
const padding = createVar()
const icon = createVar()
const color = createVar()
const colorReadOnly = createVar()
const colorDisabled = createVar()
const background = createVar()
const backgroundHover = createVar()
const backgroundFocus = createVar()
const backgroundReadOnly = createVar()
const backgroundDisabled = createVar()
const border = createVar()
const borderColor = createVar()
const borderColorHover = createVar()
const borderColorFocus = createVar()
const borderColorReadOnly = createVar()
const borderColorError = createVar()
const borderColorDisabled = createVar()
const borderWidth = createVar()
const placeholder = createVar()
const before = createVar()
const after = createVar()

export const InputStyle = recipe({
  base: [
    SquircleStyle,
    {
      vars: {
        [borderWidth]: theme.input.border.width,
        [border]: `${borderWidth} ${theme.input.border.style}`,
        [radiusVar]: theme.input.radius,
        [placeholder]: theme.input.placeholder,
        [before]: theme.input.before,
        [after]: theme.input.after,
      },
      boxSizing: 'border-box',
      display: 'flex',
      placeItems: 'center',
      blockSize: height,
      color,
      background,
      border,
      borderColor,
      transition: `${theme.input.transition.duration} ${theme.input.transition.easing}`,
      ':hover': {
        vars: {
          [background]: backgroundHover,
          [borderColor]: borderColorHover,
        },
      },
      ':focus-within': {
        vars: {
          [background]: backgroundFocus,
          [borderColor]: borderColorFocus,
        },
      },
      selectors: {
        '&:has(> input:read-only)': {
          vars: {
            [color]: colorReadOnly,
            [background]: backgroundReadOnly,
            [borderColor]: borderColorReadOnly,
          },
        },
        '&:has(> input[aria-invalid="true"])': {
          vars: {
            [borderColor]: borderColorError,
          },
        },
        '&:has(> input:disabled)': {
          vars: {
            [color]: colorDisabled,
            [background]: backgroundDisabled,
            [borderColor]: borderColorDisabled,
            [placeholder]: color,
          },
        },
      },
    },
  ],
  variants: {
    variant: {
      primary: {
        vars: {
          [color]: theme.input.primary.color,
          [colorReadOnly]: theme.input.primary.colorReadOnly,
          [colorDisabled]: theme.input.primary.colorDisabled,
          [background]: theme.input.primary.background,
          [backgroundHover]: theme.input.primary.backgroundHover,
          [backgroundFocus]: theme.input.primary.backgroundFocus,
          [backgroundReadOnly]: theme.input.primary.backgroundReadOnly,
          [backgroundDisabled]: theme.input.primary.backgroundDisabled,
          [borderColor]: theme.input.primary.border,
          [borderColorHover]: theme.input.primary.borderHover,
          [borderColorFocus]: theme.input.primary.borderFocus,
          [borderColorReadOnly]: theme.input.primary.borderReadOnly,
          [borderColorError]: theme.input.primary.borderError,
          [borderColorDisabled]: theme.input.primary.borderDisabled,
        },
      },
      secondary: {
        vars: {
          [color]: theme.input.secondary.color,
          [colorReadOnly]: theme.input.secondary.colorReadOnly,
          [colorDisabled]: theme.input.secondary.colorDisabled,
          [background]: theme.input.secondary.background,
          [backgroundHover]: theme.input.secondary.backgroundHover,
          [backgroundFocus]: theme.input.secondary.backgroundFocus,
          [backgroundReadOnly]: theme.input.secondary.backgroundReadOnly,
          [backgroundDisabled]: theme.input.secondary.backgroundDisabled,
          [borderColor]: theme.input.secondary.border,
          [borderColorHover]: theme.input.secondary.borderHover,
          [borderColorFocus]: theme.input.secondary.borderFocus,
          [borderColorReadOnly]: theme.input.secondary.borderReadOnly,
          [borderColorError]: theme.input.secondary.borderError,
          [borderColorDisabled]: theme.input.secondary.borderDisabled,
        },
      },
    },
    size: {
      small: {
        ...theme.input.small.font,
        vars: {
          [gap]: theme.input.small.gap,
          [height]: theme.input.small.height,
          [padding]: theme.input.small.padding,
          [icon]: theme.input.small.icon,
        },
      },
      medium: {
        ...theme.input.medium.font,
        vars: {
          [gap]: theme.input.medium.gap,
          [height]: theme.input.medium.height,
          [padding]: theme.input.medium.padding,
          [icon]: theme.input.medium.icon,
        },
      },
      large: {
        ...theme.input.large.font,
        vars: {
          [gap]: theme.input.large.gap,
          [height]: theme.input.large.height,
          [padding]: theme.input.large.padding,
          [icon]: theme.input.large.icon,
        },
      },
    },
  },
})

globalStyle(`${InputStyle.classNames.base} > input`, {
  boxSizing: 'border-box',
  flex: '1',
  minInlineSize: '0', // https://stackoverflow.com/questions/48776966/input-doesnt-respect-flex-container-width
  blockSize: stretch,
  paddingBlock: '0',
  paddingInline: padding,
  font: 'inherit',
  color: 'inherit',
  letterSpacing: 'inherit',
  outlineColor: 'transparent', // https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/#:~:text=outline
  background: 'none',
  border: '0',
  '@media': {
    '(forced-colors: none)': {
      outlineWidth: '0',
    },
  },
})

globalStyle(`${InputStyle.classNames.base} > input::placeholder`, {
  color: placeholder,
})

globalStyle(`${InputStyle.classNames.base} > :not(style) ~ input`, {
  paddingInlineStart: gap,
})

globalStyle(`${InputStyle.classNames.base} > input:not(:last-child)`, {
  paddingInlineEnd: gap,
})

export const InputBeforeStyle = style({
  marginInlineStart: gap,
})

export const InputAfterStyle = style({
  marginInlineStart: `calc(${gap} - ${padding})`,
  marginInlineEnd: gap,
})

export const SearchInputBeforeStyle = style({
  fontSize: icon,
  color: before,
})
