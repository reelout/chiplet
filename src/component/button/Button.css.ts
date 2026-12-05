import { createVar, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { disabledSelector, stretch } from '../../theme/global.css'
import { font } from '../../theme/font'
import { squircle } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

const gapVar = createVar()
const minInlineSizeVar = createVar()
const paddingInlineVar = createVar()
const iconSizeVar = createVar()
const colorVar = createVar()
const colorHoverVar = createVar()
const colorPressedVar = createVar()
const colorDisabledVar = createVar()
const backgroundVar = createVar()
const backgroundHoverVar = createVar()
const backgroundPressedVar = createVar()
const backgroundDisabledVar = createVar()
const borderColorVar = createVar()
const borderColorHoverVar = createVar()
const borderColorPressedVar = createVar()
const borderColorDisabledVar = createVar()

export const interactiveClass = style({
  cursor: 'pointer',
  selectors: {
    [`&${disabledSelector}`]: {
      cursor: 'not-allowed',
    },
  },
})

export const buttonRecipe = recipe({
  base: [
    {
      boxSizing: 'border-box',
      display: 'inline-flex',
      gap: gapVar,
      placeContent: 'center',
      placeItems: 'center',
      minInlineSize: minInlineSizeVar,
      paddingBlock: '0',
      paddingInline: paddingInlineVar,
      color: colorVar,
      cursor: 'pointer',
      userSelect: 'none',
      background: backgroundVar,
      border: `${theme.button.border.width} ${theme.button.border.style} ${borderColorVar}`,
      transition: `${theme.button.transition.duration} ${theme.button.transition.easing}`,
      transitionProperty: 'color, background-color, border-color, box-shadow',
      ':hover': {
        vars: {
          [colorVar]: colorHoverVar,
          [backgroundVar]: backgroundHoverVar,
          [borderColorVar]: borderColorHoverVar,
        },
      },
      ':active': {
        vars: {
          [colorVar]: colorPressedVar,
          [backgroundVar]: backgroundPressedVar,
          [borderColorVar]: borderColorPressedVar,
        },
      },
      selectors: {
        [`&${disabledSelector}`]: {
          vars: {
            [colorVar]: colorDisabledVar,
            [backgroundVar]: backgroundDisabledVar,
            [borderColorVar]: borderColorDisabledVar,
          },
          cursor: 'not-allowed',
          boxShadow: theme.shadow.none,
        },
      },
    },
  ],
  variants: {
    color: {
      default: {},
      primary: {},
      success: {},
      warning: {},
      danger: {},
    },
    variant: {
      primary: {
        boxShadow: theme.button.primary.shadow,
      },
      secondary: {
        boxShadow: theme.button.secondary.shadow,
      },
      tertiary: {
        boxShadow: theme.button.tertiary.shadow,
      },
    },
    size: {
      small: {
        vars: {
          [gapVar]: theme.button.small.gap,
          [minInlineSizeVar]: theme.button.small.minWidth,
          [paddingInlineVar]: theme.button.small.padding,
          [iconSizeVar]: theme.button.small.icon,
        },
        blockSize: theme.button.small.height,
        font: font(theme.button.small.font),
      },
      medium: {
        vars: {
          [gapVar]: theme.button.medium.gap,
          [minInlineSizeVar]: theme.button.medium.minWidth,
          [paddingInlineVar]: theme.button.medium.padding,
          [iconSizeVar]: theme.button.medium.icon,
        },
        blockSize: theme.button.medium.height,
        font: font(theme.button.medium.font),
      },
      large: {
        vars: {
          [gapVar]: theme.button.large.gap,
          [minInlineSizeVar]: theme.button.large.minWidth,
          [paddingInlineVar]: theme.button.large.padding,
          [iconSizeVar]: theme.button.large.icon,
        },
        blockSize: theme.button.large.height,
        font: font(theme.button.large.font),
      },
    },
    shape: {
      rounded: {},
      circular: { borderRadius: theme.radius.full },
    },
    block: {
      true: {
        display: 'flex',
        inlineSize: stretch,
      },
    },
  },
  compoundVariants: [
    //#region shape
    {
      variants: { shape: 'rounded', size: 'small' },
      style: squircle(theme.button.small.radius),
    },
    {
      variants: { shape: 'rounded', size: 'medium' },
      style: squircle(theme.button.medium.radius),
    },
    {
      variants: { shape: 'rounded', size: 'large' },
      style: squircle(theme.button.large.radius),
    },
    //#endregion
    //#region primary
    {
      variants: { variant: 'primary', color: 'default' },
      style: {
        vars: {
          [colorVar]: theme.button.primary.neutral.color,
          [colorHoverVar]: theme.button.primary.neutral.colorHover,
          [colorPressedVar]: theme.button.primary.neutral.colorPressed,
          [colorDisabledVar]: theme.button.primary.neutral.colorDisabled,
          [backgroundVar]: theme.button.primary.neutral.background,
          [backgroundHoverVar]: theme.button.primary.neutral.backgroundHover,
          [backgroundPressedVar]: theme.button.primary.neutral.backgroundPressed,
          [backgroundDisabledVar]: theme.button.primary.neutral.backgroundDisabled,
          [borderColorVar]: theme.button.primary.neutral.border,
          [borderColorHoverVar]: theme.button.primary.neutral.borderHover,
          [borderColorPressedVar]: theme.button.primary.neutral.borderPressed,
          [borderColorDisabledVar]: theme.button.primary.neutral.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'primary' },
      style: {
        vars: {
          [colorVar]: theme.button.primary.accent.color,
          [colorHoverVar]: theme.button.primary.accent.colorHover,
          [colorPressedVar]: theme.button.primary.accent.colorPressed,
          [colorDisabledVar]: theme.button.primary.accent.colorDisabled,
          [backgroundVar]: theme.button.primary.accent.background,
          [backgroundHoverVar]: theme.button.primary.accent.backgroundHover,
          [backgroundPressedVar]: theme.button.primary.accent.backgroundPressed,
          [backgroundDisabledVar]: theme.button.primary.accent.backgroundDisabled,
          [borderColorVar]: theme.button.primary.accent.border,
          [borderColorHoverVar]: theme.button.primary.accent.borderHover,
          [borderColorPressedVar]: theme.button.primary.accent.borderPressed,
          [borderColorDisabledVar]: theme.button.primary.accent.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'success' },
      style: {
        vars: {
          [colorVar]: theme.button.primary.success.color,
          [colorHoverVar]: theme.button.primary.success.colorHover,
          [colorPressedVar]: theme.button.primary.success.colorPressed,
          [colorDisabledVar]: theme.button.primary.success.colorDisabled,
          [backgroundVar]: theme.button.primary.success.background,
          [backgroundHoverVar]: theme.button.primary.success.backgroundHover,
          [backgroundPressedVar]: theme.button.primary.success.backgroundPressed,
          [backgroundDisabledVar]: theme.button.primary.success.backgroundDisabled,
          [borderColorVar]: theme.button.primary.success.border,
          [borderColorHoverVar]: theme.button.primary.success.borderHover,
          [borderColorPressedVar]: theme.button.primary.success.borderPressed,
          [borderColorDisabledVar]: theme.button.primary.success.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'warning' },
      style: {
        vars: {
          [colorVar]: theme.button.primary.warning.color,
          [colorHoverVar]: theme.button.primary.warning.colorHover,
          [colorPressedVar]: theme.button.primary.warning.colorPressed,
          [colorDisabledVar]: theme.button.primary.warning.colorDisabled,
          [backgroundVar]: theme.button.primary.warning.background,
          [backgroundHoverVar]: theme.button.primary.warning.backgroundHover,
          [backgroundPressedVar]: theme.button.primary.warning.backgroundPressed,
          [backgroundDisabledVar]: theme.button.primary.warning.backgroundDisabled,
          [borderColorVar]: theme.button.primary.warning.border,
          [borderColorHoverVar]: theme.button.primary.warning.borderHover,
          [borderColorPressedVar]: theme.button.primary.warning.borderPressed,
          [borderColorDisabledVar]: theme.button.primary.warning.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'danger' },
      style: {
        vars: {
          [colorVar]: theme.button.primary.destructive.color,
          [colorHoverVar]: theme.button.primary.destructive.colorHover,
          [colorPressedVar]: theme.button.primary.destructive.colorPressed,
          [colorDisabledVar]: theme.button.primary.destructive.colorDisabled,
          [backgroundVar]: theme.button.primary.destructive.background,
          [backgroundHoverVar]: theme.button.primary.destructive.backgroundHover,
          [backgroundPressedVar]: theme.button.primary.destructive.backgroundPressed,
          [backgroundDisabledVar]: theme.button.primary.destructive.backgroundDisabled,
          [borderColorVar]: theme.button.primary.destructive.border,
          [borderColorHoverVar]: theme.button.primary.destructive.borderHover,
          [borderColorPressedVar]: theme.button.primary.destructive.borderPressed,
          [borderColorDisabledVar]: theme.button.primary.destructive.borderDisabled,
        },
      },
    },
    //#endregion

    //#region secondary
    {
      variants: { variant: 'secondary', color: 'default' },
      style: {
        vars: {
          [colorVar]: theme.button.secondary.neutral.color,
          [colorHoverVar]: theme.button.secondary.neutral.colorHover,
          [colorPressedVar]: theme.button.secondary.neutral.colorPressed,
          [colorDisabledVar]: theme.button.secondary.neutral.colorDisabled,
          [backgroundVar]: theme.button.secondary.neutral.background,
          [backgroundHoverVar]: theme.button.secondary.neutral.backgroundHover,
          [backgroundPressedVar]: theme.button.secondary.neutral.backgroundPressed,
          [backgroundDisabledVar]: theme.button.secondary.neutral.backgroundDisabled,
          [borderColorVar]: theme.button.secondary.neutral.border,
          [borderColorHoverVar]: theme.button.secondary.neutral.borderHover,
          [borderColorPressedVar]: theme.button.secondary.neutral.borderPressed,
          [borderColorDisabledVar]: theme.button.secondary.neutral.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'primary' },
      style: {
        vars: {
          [colorVar]: theme.button.secondary.accent.color,
          [colorHoverVar]: theme.button.secondary.accent.colorHover,
          [colorPressedVar]: theme.button.secondary.accent.colorPressed,
          [colorDisabledVar]: theme.button.secondary.accent.colorDisabled,
          [backgroundVar]: theme.button.secondary.accent.background,
          [backgroundHoverVar]: theme.button.secondary.accent.backgroundHover,
          [backgroundPressedVar]: theme.button.secondary.accent.backgroundPressed,
          [backgroundDisabledVar]: theme.button.secondary.accent.backgroundDisabled,
          [borderColorVar]: theme.button.secondary.accent.border,
          [borderColorHoverVar]: theme.button.secondary.accent.borderHover,
          [borderColorPressedVar]: theme.button.secondary.accent.borderPressed,
          [borderColorDisabledVar]: theme.button.secondary.accent.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'success' },
      style: {
        vars: {
          [colorVar]: theme.button.secondary.success.color,
          [colorHoverVar]: theme.button.secondary.success.colorHover,
          [colorPressedVar]: theme.button.secondary.success.colorPressed,
          [colorDisabledVar]: theme.button.secondary.success.colorDisabled,
          [backgroundVar]: theme.button.secondary.success.background,
          [backgroundHoverVar]: theme.button.secondary.success.backgroundHover,
          [backgroundPressedVar]: theme.button.secondary.success.backgroundPressed,
          [backgroundDisabledVar]: theme.button.secondary.success.backgroundDisabled,
          [borderColorVar]: theme.button.secondary.success.border,
          [borderColorHoverVar]: theme.button.secondary.success.borderHover,
          [borderColorPressedVar]: theme.button.secondary.success.borderPressed,
          [borderColorDisabledVar]: theme.button.secondary.success.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'warning' },
      style: {
        vars: {
          [colorVar]: theme.button.secondary.warning.color,
          [colorHoverVar]: theme.button.secondary.warning.colorHover,
          [colorPressedVar]: theme.button.secondary.warning.colorPressed,
          [colorDisabledVar]: theme.button.secondary.warning.colorDisabled,
          [backgroundVar]: theme.button.secondary.warning.background,
          [backgroundHoverVar]: theme.button.secondary.warning.backgroundHover,
          [backgroundPressedVar]: theme.button.secondary.warning.backgroundPressed,
          [backgroundDisabledVar]: theme.button.secondary.warning.backgroundDisabled,
          [borderColorVar]: theme.button.secondary.warning.border,
          [borderColorHoverVar]: theme.button.secondary.warning.borderHover,
          [borderColorPressedVar]: theme.button.secondary.warning.borderPressed,
          [borderColorDisabledVar]: theme.button.secondary.warning.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'danger' },
      style: {
        vars: {
          [colorVar]: theme.button.secondary.destructive.color,
          [colorHoverVar]: theme.button.secondary.destructive.colorHover,
          [colorPressedVar]: theme.button.secondary.destructive.colorPressed,
          [colorDisabledVar]: theme.button.secondary.destructive.colorDisabled,
          [backgroundVar]: theme.button.secondary.destructive.background,
          [backgroundHoverVar]: theme.button.secondary.destructive.backgroundHover,
          [backgroundPressedVar]: theme.button.secondary.destructive.backgroundPressed,
          [backgroundDisabledVar]: theme.button.secondary.destructive.backgroundDisabled,
          [borderColorVar]: theme.button.secondary.destructive.border,
          [borderColorHoverVar]: theme.button.secondary.destructive.borderHover,
          [borderColorPressedVar]: theme.button.secondary.destructive.borderPressed,
          [borderColorDisabledVar]: theme.button.secondary.destructive.borderDisabled,
        },
      },
    },
    //#endregion

    //#region tertiary
    {
      variants: { variant: 'tertiary', color: 'default' },
      style: {
        vars: {
          [colorVar]: theme.button.tertiary.neutral.color,
          [colorHoverVar]: theme.button.tertiary.neutral.colorHover,
          [colorPressedVar]: theme.button.tertiary.neutral.colorPressed,
          [colorDisabledVar]: theme.button.tertiary.neutral.colorDisabled,
          [backgroundVar]: theme.button.tertiary.neutral.background,
          [backgroundHoverVar]: theme.button.tertiary.neutral.backgroundHover,
          [backgroundPressedVar]: theme.button.tertiary.neutral.backgroundPressed,
          [backgroundDisabledVar]: theme.button.tertiary.neutral.backgroundDisabled,
          [borderColorVar]: theme.button.tertiary.neutral.border,
          [borderColorHoverVar]: theme.button.tertiary.neutral.borderHover,
          [borderColorPressedVar]: theme.button.tertiary.neutral.borderPressed,
          [borderColorDisabledVar]: theme.button.tertiary.neutral.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'primary' },
      style: {
        vars: {
          [colorVar]: theme.button.tertiary.accent.color,
          [colorHoverVar]: theme.button.tertiary.accent.colorHover,
          [colorPressedVar]: theme.button.tertiary.accent.colorPressed,
          [colorDisabledVar]: theme.button.tertiary.accent.colorDisabled,
          [backgroundVar]: theme.button.tertiary.accent.background,
          [backgroundHoverVar]: theme.button.tertiary.accent.backgroundHover,
          [backgroundPressedVar]: theme.button.tertiary.accent.backgroundPressed,
          [backgroundDisabledVar]: theme.button.tertiary.accent.backgroundDisabled,
          [borderColorVar]: theme.button.tertiary.accent.border,
          [borderColorHoverVar]: theme.button.tertiary.accent.borderHover,
          [borderColorPressedVar]: theme.button.tertiary.accent.borderPressed,
          [borderColorDisabledVar]: theme.button.tertiary.accent.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'success' },
      style: {
        vars: {
          [colorVar]: theme.button.tertiary.success.color,
          [colorHoverVar]: theme.button.tertiary.success.colorHover,
          [colorPressedVar]: theme.button.tertiary.success.colorPressed,
          [colorDisabledVar]: theme.button.tertiary.success.colorDisabled,
          [backgroundVar]: theme.button.tertiary.success.background,
          [backgroundHoverVar]: theme.button.tertiary.success.backgroundHover,
          [backgroundPressedVar]: theme.button.tertiary.success.backgroundPressed,
          [backgroundDisabledVar]: theme.button.tertiary.success.backgroundDisabled,
          [borderColorVar]: theme.button.tertiary.success.border,
          [borderColorHoverVar]: theme.button.tertiary.success.borderHover,
          [borderColorPressedVar]: theme.button.tertiary.success.borderPressed,
          [borderColorDisabledVar]: theme.button.tertiary.success.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'warning' },
      style: {
        vars: {
          [colorVar]: theme.button.tertiary.warning.color,
          [colorHoverVar]: theme.button.tertiary.warning.colorHover,
          [colorPressedVar]: theme.button.tertiary.warning.colorPressed,
          [colorDisabledVar]: theme.button.tertiary.warning.colorDisabled,
          [backgroundVar]: theme.button.tertiary.warning.background,
          [backgroundHoverVar]: theme.button.tertiary.warning.backgroundHover,
          [backgroundPressedVar]: theme.button.tertiary.warning.backgroundPressed,
          [backgroundDisabledVar]: theme.button.tertiary.warning.backgroundDisabled,
          [borderColorVar]: theme.button.tertiary.warning.border,
          [borderColorHoverVar]: theme.button.tertiary.warning.borderHover,
          [borderColorPressedVar]: theme.button.tertiary.warning.borderPressed,
          [borderColorDisabledVar]: theme.button.tertiary.warning.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'danger' },
      style: {
        vars: {
          [colorVar]: theme.button.tertiary.destructive.color,
          [colorHoverVar]: theme.button.tertiary.destructive.colorHover,
          [colorPressedVar]: theme.button.tertiary.destructive.colorPressed,
          [colorDisabledVar]: theme.button.tertiary.destructive.colorDisabled,
          [backgroundVar]: theme.button.tertiary.destructive.background,
          [backgroundHoverVar]: theme.button.tertiary.destructive.backgroundHover,
          [backgroundPressedVar]: theme.button.tertiary.destructive.backgroundPressed,
          [backgroundDisabledVar]: theme.button.tertiary.destructive.backgroundDisabled,
          [borderColorVar]: theme.button.tertiary.destructive.border,
          [borderColorHoverVar]: theme.button.tertiary.destructive.borderHover,
          [borderColorPressedVar]: theme.button.tertiary.destructive.borderPressed,
          [borderColorDisabledVar]: theme.button.tertiary.destructive.borderDisabled,
        },
      },
    },
    //#endregion
  ],
})

export const buttonAfterClass = style({
  marginInlineEnd: `calc(${gapVar} - ${paddingInlineVar})`,
})

export const iconButtonClass = style({
  vars: {
    [minInlineSizeVar]: '0',
    [paddingInlineVar]: '0',
  },
  aspectRatio: '1 / 1',
  font: `${iconSizeVar} monospace`,
})

export const linkButtonClass = style({
  textDecoration: 'none',
})
