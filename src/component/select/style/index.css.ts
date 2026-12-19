import { createVar, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import {
  ActiveSelector,
  radiusVar,
  DisabledSelector,
  HighlightName,
  SquircleStyle,
} from '../../../theme/global.css'
import { theme } from '../../../theme/theme'

const gap = createVar()
const minWidth = createVar()
const padding = createVar()
const paddingBlock = createVar()
const paddingInline = createVar()
const margin = createVar()
const marginBlock = createVar()
const marginInline = createVar()
const icon = createVar()
const color = createVar()
const colorChecked = createVar()
const colorDisabled = createVar()
const cursor = createVar()
const cursorDisabled = createVar()
const background = createVar()
const backgroundHover = createVar()
const backgroundPressed = createVar()
const backgroundDisabled = createVar()
const border = createVar()
const borderWidth = createVar()

const gridTemplate = "'a b c' / auto 1fr auto"
const gridColumn = 'span 3'

export const ListStyle = style({
  vars: {
    [gap]: theme.menu.gap,
    [minWidth]: theme.menu.minWidth,
    [padding]: theme.menu.padding,
  },
  position: 'relative',
  boxSizing: 'border-box',
  display: 'grid',
  gridTemplate,
  gap,
  minInlineSize: minWidth,
  padding,
  margin: '0',
  overflow: 'auto',
  scrollSnapType: 'both mandatory',
  scrollPadding: padding,
  selectors: {
    [`&::highlight(${HighlightName})`]: {
      textDecorationLine: 'underline',
    },
  },
})

export const ItemStyle = recipe({
  base: [
    SquircleStyle,
    {
      ...theme.menu.item.font,
      vars: {
        [gap]: theme.menu.item.gap,
        [padding]: `${paddingBlock} ${paddingInline}`,
        [paddingBlock]: theme.menu.item.padding.block,
        [paddingInline]: theme.menu.item.padding.inline,
        [icon]: theme.menu.item.icon,
        [color]: theme.menu.item.color,
        [colorDisabled]: theme.menu.item.colorDisabled,
        [cursor]: 'pointer',
        [cursorDisabled]: 'not-allowed',
        [background]: theme.menu.item.background,
        [backgroundHover]: theme.menu.item.backgroundHover,
        [backgroundPressed]: theme.menu.item.backgroundPressed,
        [backgroundDisabled]: theme.menu.item.backgroundDisabled,
        [radiusVar]: theme.menu.item.radius,
      },
      display: 'grid',
      gridTemplateRows: 'subgrid',
      gridTemplateColumns: 'subgrid',
      gridColumn,
      gap,
      placeItems: 'start',
      padding,
      color,
      cursor,
      scrollSnapAlign: 'center',
      background,
      ':hover': {
        vars: {
          [background]: backgroundHover,
        },
      },
      selectors: {
        [`&${ActiveSelector}`]: {
          vars: {
            [background]: backgroundPressed,
          },
        },
        [`&${DisabledSelector}`]: {
          vars: {
            [color]: colorDisabled,
            [cursor]: cursorDisabled,
            [background]: backgroundDisabled,
          },
        },
      },
    },
  ],
  variants: {
    danger: {
      true: {
        vars: {
          [color]: theme.color.action.destructive.foreground.default,
        },
      },
    },
  },
})

export const ItemContentStyle = style({
  gridArea: 'b',
})

export const ItemBeforeStyle = style({
  display: 'flex',
  gridArea: 'a',
  placeItems: 'center',
  ':empty': {
    display: 'none',
  },
})

export const ItemAfterStyle = style({
  display: 'flex',
  gridArea: 'c',
  placeItems: 'center',
  ':empty': {
    display: 'none',
  },
})

export const ItemIconStyle = style({
  vars: {
    [marginBlock]: `calc((1lh - ${icon}) / 2)`,
    [color]: theme.color.background.transparent,
    [colorChecked]: 'inherit',
  },
  flexShrink: '0',
  marginBlock,
  fontSize: icon,
  color,
  selectors: {
    ':is([aria-checked="true"], [aria-selected="true"]) &': {
      vars: {
        [color]: colorChecked,
      },
    },
  },
})

export const SeparatorStyle = style({
  vars: {
    [margin]: `${marginBlock} ${marginInline}`,
    [marginBlock]: theme.menu.item.padding.block,
    [marginInline]: '0',
    [color]: theme.divider.color,
    [border]: `${borderWidth} ${theme.divider.style}`,
    [borderWidth]: theme.divider.width,
  },
  display: 'block',
  gridColumn,
  padding: '0',
  margin,
  color,
  borderBlockEnd: border,
})

export const GroupStyle = style({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn,
  gap: 'inherit',
})

export const GroupHeaderStyle = style({
  vars: {
    [padding]: `${paddingBlock} ${paddingInline}`,
    [paddingBlock]: theme.menu.group.padding.block,
    [paddingInline]: theme.menu.group.padding.inline,
    [color]: theme.menu.group.color,
  },
  position: 'sticky',
  insetBlockStart: '0',
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn,
  gap: theme.menu.group.gap,
  padding,
})

export const GroupLabelStyle = style({
  ...theme.menu.group.font,
  gridColumn,
  color,
})

export const GroupNestedListStyle = style({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn,
  gap: 'inherit',
  padding: '0',
  margin: '0',
})
