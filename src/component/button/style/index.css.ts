import { createVar, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { radiusVar, DisabledSelector, SquircleStyle, stretch } from '../../../theme/global.css'
import { theme } from '../../../theme/theme'

const gap = createVar()
const minWidth = createVar()
const height = createVar()
const padding = createVar()
const icon = createVar()
const color = createVar()
const colorHover = createVar()
const colorPressed = createVar()
const colorDisabled = createVar()
const cursor = createVar()
const cursorDisabled = createVar()
const background = createVar()
const backgroundHover = createVar()
const backgroundPressed = createVar()
const backgroundDisabled = createVar()
const border = createVar()
const borderColor = createVar()
const borderColorHover = createVar()
const borderColorPressed = createVar()
const borderColorDisabled = createVar()
const borderWidth = createVar()
const shadow = createVar()
const shadowDisabled = createVar()
const transition = createVar()

export const InteractiveStyle = style({
  vars: {
    [cursor]: 'pointer',
    [cursorDisabled]: 'not-allowed',
  },
  cursor,
  selectors: {
    [`&${DisabledSelector}`]: {
      vars: {
        [cursor]: cursorDisabled,
      },
    },
  },
})

export const ButtonStyle = recipe({
  base: [
    {
      vars: {
        [cursor]: 'pointer',
        [cursorDisabled]: 'not-allowed',
        [borderWidth]: theme.button.border.width,
        [border]: `${borderWidth} ${theme.button.border.style} ${borderColor}`,
        [transition]: `${theme.button.transition.duration} ${theme.button.transition.easing}`,
      },
      boxSizing: 'border-box',
      display: 'inline-flex',
      gap,
      placeContent: 'center',
      placeItems: 'center',
      minInlineSize: minWidth,
      blockSize: height,
      paddingBlock: '0',
      paddingInline: padding,
      color,
      cursor,
      userSelect: 'none',
      outlineOffset: theme.focus.indicator.offset,
      background,
      border,
      boxShadow: shadow,
      transition,
      ':hover': {
        vars: {
          [color]: colorHover,
          [background]: backgroundHover,
          [borderColor]: borderColorHover,
        },
      },
      ':active': {
        vars: {
          [color]: colorPressed,
          [background]: backgroundPressed,
          [borderColor]: borderColorPressed,
        },
      },
      selectors: {
        [`&${DisabledSelector}`]: {
          vars: {
            [color]: colorDisabled,
            [cursor]: cursorDisabled,
            [background]: backgroundDisabled,
            [borderColor]: borderColorDisabled,
            [shadow]: shadowDisabled,
          },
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
        vars: {
          [shadow]: theme.button.primary.neutral.shadow,
          [shadowDisabled]: theme.shadow.none,
        },
      },
      secondary: {
        vars: {
          [shadow]: theme.button.secondary.neutral.shadow,
          [shadowDisabled]: theme.shadow.none,
        },
      },
      tertiary: {
        vars: {
          [shadow]: theme.button.tertiary.neutral.shadow,
          [shadowDisabled]: theme.shadow.none,
        },
      },
    },
    size: {
      small: {
        ...theme.button.small.font,
        vars: {
          [gap]: theme.button.small.gap,
          [minWidth]: theme.button.small.minWidth,
          [height]: theme.button.small.height,
          [padding]: theme.button.small.padding,
          [icon]: theme.button.small.icon,
          [radiusVar]: theme.button.radius.default,
        },
      },
      medium: {
        ...theme.button.medium.font,
        vars: {
          [gap]: theme.button.medium.gap,
          [minWidth]: theme.button.medium.minWidth,
          [height]: theme.button.medium.height,
          [padding]: theme.button.medium.padding,
          [icon]: theme.button.medium.icon,
          [radiusVar]: theme.button.radius.default,
        },
      },
      large: {
        ...theme.button.large.font,
        vars: {
          [gap]: theme.button.large.gap,
          [minWidth]: theme.button.large.minWidth,
          [height]: theme.button.large.height,
          [padding]: theme.button.large.padding,
          [icon]: theme.button.large.icon,
          [radiusVar]: theme.button.radius.default,
        },
      },
    },
    shape: {
      rounded: SquircleStyle,
      circular: {
        borderRadius: theme.button.radius.full,
      },
    },
    block: {
      true: {
        display: 'flex',
        inlineSize: stretch,
      },
    },
  },
  compoundVariants: [
    //#region primary
    {
      variants: { variant: 'primary', color: 'default' },
      style: {
        vars: {
          [color]: theme.button.primary.neutral.color,
          [colorHover]: theme.button.primary.neutral.colorHover,
          [colorPressed]: theme.button.primary.neutral.colorPressed,
          [colorDisabled]: theme.button.primary.neutral.colorDisabled,
          [background]: theme.button.primary.neutral.background,
          [backgroundHover]: theme.button.primary.neutral.backgroundHover,
          [backgroundPressed]: theme.button.primary.neutral.backgroundPressed,
          [backgroundDisabled]: theme.button.primary.neutral.backgroundDisabled,
          [borderColor]: theme.button.primary.neutral.border,
          [borderColorHover]: theme.button.primary.neutral.borderHover,
          [borderColorPressed]: theme.button.primary.neutral.borderPressed,
          [borderColorDisabled]: theme.button.primary.neutral.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'primary' },
      style: {
        vars: {
          [color]: theme.button.primary.accent.color,
          [colorHover]: theme.button.primary.accent.colorHover,
          [colorPressed]: theme.button.primary.accent.colorPressed,
          [colorDisabled]: theme.button.primary.accent.colorDisabled,
          [background]: theme.button.primary.accent.background,
          [backgroundHover]: theme.button.primary.accent.backgroundHover,
          [backgroundPressed]: theme.button.primary.accent.backgroundPressed,
          [backgroundDisabled]: theme.button.primary.accent.backgroundDisabled,
          [borderColor]: theme.button.primary.accent.border,
          [borderColorHover]: theme.button.primary.accent.borderHover,
          [borderColorPressed]: theme.button.primary.accent.borderPressed,
          [borderColorDisabled]: theme.button.primary.accent.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'success' },
      style: {
        vars: {
          [color]: theme.button.primary.success.color,
          [colorHover]: theme.button.primary.success.colorHover,
          [colorPressed]: theme.button.primary.success.colorPressed,
          [colorDisabled]: theme.button.primary.success.colorDisabled,
          [background]: theme.button.primary.success.background,
          [backgroundHover]: theme.button.primary.success.backgroundHover,
          [backgroundPressed]: theme.button.primary.success.backgroundPressed,
          [backgroundDisabled]: theme.button.primary.success.backgroundDisabled,
          [borderColor]: theme.button.primary.success.border,
          [borderColorHover]: theme.button.primary.success.borderHover,
          [borderColorPressed]: theme.button.primary.success.borderPressed,
          [borderColorDisabled]: theme.button.primary.success.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'warning' },
      style: {
        vars: {
          [color]: theme.button.primary.warning.color,
          [colorHover]: theme.button.primary.warning.colorHover,
          [colorPressed]: theme.button.primary.warning.colorPressed,
          [colorDisabled]: theme.button.primary.warning.colorDisabled,
          [background]: theme.button.primary.warning.background,
          [backgroundHover]: theme.button.primary.warning.backgroundHover,
          [backgroundPressed]: theme.button.primary.warning.backgroundPressed,
          [backgroundDisabled]: theme.button.primary.warning.backgroundDisabled,
          [borderColor]: theme.button.primary.warning.border,
          [borderColorHover]: theme.button.primary.warning.borderHover,
          [borderColorPressed]: theme.button.primary.warning.borderPressed,
          [borderColorDisabled]: theme.button.primary.warning.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'primary', color: 'danger' },
      style: {
        vars: {
          [color]: theme.button.primary.destructive.color,
          [colorHover]: theme.button.primary.destructive.colorHover,
          [colorPressed]: theme.button.primary.destructive.colorPressed,
          [colorDisabled]: theme.button.primary.destructive.colorDisabled,
          [background]: theme.button.primary.destructive.background,
          [backgroundHover]: theme.button.primary.destructive.backgroundHover,
          [backgroundPressed]: theme.button.primary.destructive.backgroundPressed,
          [backgroundDisabled]: theme.button.primary.destructive.backgroundDisabled,
          [borderColor]: theme.button.primary.destructive.border,
          [borderColorHover]: theme.button.primary.destructive.borderHover,
          [borderColorPressed]: theme.button.primary.destructive.borderPressed,
          [borderColorDisabled]: theme.button.primary.destructive.borderDisabled,
        },
      },
    },
    //#endregion

    //#region secondary
    {
      variants: { variant: 'secondary', color: 'default' },
      style: {
        vars: {
          [color]: theme.button.secondary.neutral.color,
          [colorHover]: theme.button.secondary.neutral.colorHover,
          [colorPressed]: theme.button.secondary.neutral.colorPressed,
          [colorDisabled]: theme.button.secondary.neutral.colorDisabled,
          [background]: theme.button.secondary.neutral.background,
          [backgroundHover]: theme.button.secondary.neutral.backgroundHover,
          [backgroundPressed]: theme.button.secondary.neutral.backgroundPressed,
          [backgroundDisabled]: theme.button.secondary.neutral.backgroundDisabled,
          [borderColor]: theme.button.secondary.neutral.border,
          [borderColorHover]: theme.button.secondary.neutral.borderHover,
          [borderColorPressed]: theme.button.secondary.neutral.borderPressed,
          [borderColorDisabled]: theme.button.secondary.neutral.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'primary' },
      style: {
        vars: {
          [color]: theme.button.secondary.accent.color,
          [colorHover]: theme.button.secondary.accent.colorHover,
          [colorPressed]: theme.button.secondary.accent.colorPressed,
          [colorDisabled]: theme.button.secondary.accent.colorDisabled,
          [background]: theme.button.secondary.accent.background,
          [backgroundHover]: theme.button.secondary.accent.backgroundHover,
          [backgroundPressed]: theme.button.secondary.accent.backgroundPressed,
          [backgroundDisabled]: theme.button.secondary.accent.backgroundDisabled,
          [borderColor]: theme.button.secondary.accent.border,
          [borderColorHover]: theme.button.secondary.accent.borderHover,
          [borderColorPressed]: theme.button.secondary.accent.borderPressed,
          [borderColorDisabled]: theme.button.secondary.accent.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'success' },
      style: {
        vars: {
          [color]: theme.button.secondary.success.color,
          [colorHover]: theme.button.secondary.success.colorHover,
          [colorPressed]: theme.button.secondary.success.colorPressed,
          [colorDisabled]: theme.button.secondary.success.colorDisabled,
          [background]: theme.button.secondary.success.background,
          [backgroundHover]: theme.button.secondary.success.backgroundHover,
          [backgroundPressed]: theme.button.secondary.success.backgroundPressed,
          [backgroundDisabled]: theme.button.secondary.success.backgroundDisabled,
          [borderColor]: theme.button.secondary.success.border,
          [borderColorHover]: theme.button.secondary.success.borderHover,
          [borderColorPressed]: theme.button.secondary.success.borderPressed,
          [borderColorDisabled]: theme.button.secondary.success.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'warning' },
      style: {
        vars: {
          [color]: theme.button.secondary.warning.color,
          [colorHover]: theme.button.secondary.warning.colorHover,
          [colorPressed]: theme.button.secondary.warning.colorPressed,
          [colorDisabled]: theme.button.secondary.warning.colorDisabled,
          [background]: theme.button.secondary.warning.background,
          [backgroundHover]: theme.button.secondary.warning.backgroundHover,
          [backgroundPressed]: theme.button.secondary.warning.backgroundPressed,
          [backgroundDisabled]: theme.button.secondary.warning.backgroundDisabled,
          [borderColor]: theme.button.secondary.warning.border,
          [borderColorHover]: theme.button.secondary.warning.borderHover,
          [borderColorPressed]: theme.button.secondary.warning.borderPressed,
          [borderColorDisabled]: theme.button.secondary.warning.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'secondary', color: 'danger' },
      style: {
        vars: {
          [color]: theme.button.secondary.destructive.color,
          [colorHover]: theme.button.secondary.destructive.colorHover,
          [colorPressed]: theme.button.secondary.destructive.colorPressed,
          [colorDisabled]: theme.button.secondary.destructive.colorDisabled,
          [background]: theme.button.secondary.destructive.background,
          [backgroundHover]: theme.button.secondary.destructive.backgroundHover,
          [backgroundPressed]: theme.button.secondary.destructive.backgroundPressed,
          [backgroundDisabled]: theme.button.secondary.destructive.backgroundDisabled,
          [borderColor]: theme.button.secondary.destructive.border,
          [borderColorHover]: theme.button.secondary.destructive.borderHover,
          [borderColorPressed]: theme.button.secondary.destructive.borderPressed,
          [borderColorDisabled]: theme.button.secondary.destructive.borderDisabled,
        },
      },
    },
    //#endregion

    //#region tertiary
    {
      variants: { variant: 'tertiary', color: 'default' },
      style: {
        vars: {
          [color]: theme.button.tertiary.neutral.color,
          [colorHover]: theme.button.tertiary.neutral.colorHover,
          [colorPressed]: theme.button.tertiary.neutral.colorPressed,
          [colorDisabled]: theme.button.tertiary.neutral.colorDisabled,
          [background]: theme.button.tertiary.neutral.background,
          [backgroundHover]: theme.button.tertiary.neutral.backgroundHover,
          [backgroundPressed]: theme.button.tertiary.neutral.backgroundPressed,
          [backgroundDisabled]: theme.button.tertiary.neutral.backgroundDisabled,
          [borderColor]: theme.button.tertiary.neutral.border,
          [borderColorHover]: theme.button.tertiary.neutral.borderHover,
          [borderColorPressed]: theme.button.tertiary.neutral.borderPressed,
          [borderColorDisabled]: theme.button.tertiary.neutral.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'primary' },
      style: {
        vars: {
          [color]: theme.button.tertiary.accent.color,
          [colorHover]: theme.button.tertiary.accent.colorHover,
          [colorPressed]: theme.button.tertiary.accent.colorPressed,
          [colorDisabled]: theme.button.tertiary.accent.colorDisabled,
          [background]: theme.button.tertiary.accent.background,
          [backgroundHover]: theme.button.tertiary.accent.backgroundHover,
          [backgroundPressed]: theme.button.tertiary.accent.backgroundPressed,
          [backgroundDisabled]: theme.button.tertiary.accent.backgroundDisabled,
          [borderColor]: theme.button.tertiary.accent.border,
          [borderColorHover]: theme.button.tertiary.accent.borderHover,
          [borderColorPressed]: theme.button.tertiary.accent.borderPressed,
          [borderColorDisabled]: theme.button.tertiary.accent.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'success' },
      style: {
        vars: {
          [color]: theme.button.tertiary.success.color,
          [colorHover]: theme.button.tertiary.success.colorHover,
          [colorPressed]: theme.button.tertiary.success.colorPressed,
          [colorDisabled]: theme.button.tertiary.success.colorDisabled,
          [background]: theme.button.tertiary.success.background,
          [backgroundHover]: theme.button.tertiary.success.backgroundHover,
          [backgroundPressed]: theme.button.tertiary.success.backgroundPressed,
          [backgroundDisabled]: theme.button.tertiary.success.backgroundDisabled,
          [borderColor]: theme.button.tertiary.success.border,
          [borderColorHover]: theme.button.tertiary.success.borderHover,
          [borderColorPressed]: theme.button.tertiary.success.borderPressed,
          [borderColorDisabled]: theme.button.tertiary.success.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'warning' },
      style: {
        vars: {
          [color]: theme.button.tertiary.warning.color,
          [colorHover]: theme.button.tertiary.warning.colorHover,
          [colorPressed]: theme.button.tertiary.warning.colorPressed,
          [colorDisabled]: theme.button.tertiary.warning.colorDisabled,
          [background]: theme.button.tertiary.warning.background,
          [backgroundHover]: theme.button.tertiary.warning.backgroundHover,
          [backgroundPressed]: theme.button.tertiary.warning.backgroundPressed,
          [backgroundDisabled]: theme.button.tertiary.warning.backgroundDisabled,
          [borderColor]: theme.button.tertiary.warning.border,
          [borderColorHover]: theme.button.tertiary.warning.borderHover,
          [borderColorPressed]: theme.button.tertiary.warning.borderPressed,
          [borderColorDisabled]: theme.button.tertiary.warning.borderDisabled,
        },
      },
    },
    {
      variants: { variant: 'tertiary', color: 'danger' },
      style: {
        vars: {
          [color]: theme.button.tertiary.destructive.color,
          [colorHover]: theme.button.tertiary.destructive.colorHover,
          [colorPressed]: theme.button.tertiary.destructive.colorPressed,
          [colorDisabled]: theme.button.tertiary.destructive.colorDisabled,
          [background]: theme.button.tertiary.destructive.background,
          [backgroundHover]: theme.button.tertiary.destructive.backgroundHover,
          [backgroundPressed]: theme.button.tertiary.destructive.backgroundPressed,
          [backgroundDisabled]: theme.button.tertiary.destructive.backgroundDisabled,
          [borderColor]: theme.button.tertiary.destructive.border,
          [borderColorHover]: theme.button.tertiary.destructive.borderHover,
          [borderColorPressed]: theme.button.tertiary.destructive.borderPressed,
          [borderColorDisabled]: theme.button.tertiary.destructive.borderDisabled,
        },
      },
    },
    //#endregion
  ],
})

export const ButtonAfterStyle = style({
  marginInlineEnd: `calc(${gap} - ${padding})`,
})

export const IconButtonStyle = style({
  vars: {
    [minWidth]: '0',
    [padding]: '0',
  },
  aspectRatio: '1 / 1',
  fontFamily: 'monospace',
  fontSize: icon,
})

export const LinkButtonStyle = style({
  textDecoration: 'none',
})
