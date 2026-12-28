import { style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { highlightName } from '../../hook/document/useHighlight.css'
import { activeSelector, disabledSelector } from '../../theme/global.css'
import { font } from '../../theme/font'
import { squircle } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

const menuGridTemplate = "'a b c' / auto 1fr auto"
const menuFullRow = 'span 3'
const itemPaddingBlock = `calc((${theme.menu.item.minHeight} - 1lh) / 2)`

export const menuListClass = style({
  position: 'relative',
  boxSizing: 'border-box',
  display: 'grid',
  gridTemplate: menuGridTemplate,
  gap: theme.menu.gap,
  inlineSize: theme.menu.width,
  padding: theme.menu.padding,
  margin: '0',
  overflow: 'auto',
  scrollSnapType: 'both mandatory',
  scrollPadding: theme.menu.padding,
  selectors: {
    [`&::highlight(${highlightName})`]: {
      color: 'inherit',
      textDecorationLine: 'underline',
      backgroundColor: theme.color.highlight.background,
    },
  },
})

export const menuItemRecipe = recipe({
  base: [
    squircle(theme.menu.item.radius),
    {
      display: 'grid',
      gridTemplateRows: 'subgrid',
      gridTemplateColumns: 'subgrid',
      gridColumn: menuFullRow,
      gap: theme.menu.item.gap,
      placeItems: 'start',
      minBlockSize: theme.menu.item.minHeight,
      padding: `${itemPaddingBlock} ${theme.menu.item.padding}`,
      font: font(theme.menu.item.font),
      color: 'inherit',
      cursor: 'pointer',
      scrollSnapAlign: 'center',
      background: theme.menu.item.background,
      ':hover': {
        background: theme.menu.item.backgroundHover,
      },
      selectors: {
        [`&${activeSelector}`]: {
          background: theme.menu.item.backgroundPressed,
        },
        [`&${disabledSelector}`]: {
          color: theme.menu.item.colorDisabled,
          cursor: 'not-allowed',
          background: theme.menu.item.backgroundDisabled,
        },
      },
    },
  ],
  variants: {
    danger: {
      true: {
        color: theme.menu.item.danger,
      },
    },
  },
})

export const menuItemContentClass = style({
  gridArea: 'b',
})

export const menuItemBeforeClass = style({
  display: 'flex',
  gridArea: 'a',
  placeItems: 'center',
  ':empty': {
    display: 'none',
  },
})

export const menuItemAfterClass = style({
  display: 'flex',
  gridArea: 'c',
  placeItems: 'center',
  ':empty': {
    display: 'none',
  },
})

export const menuItemIconClass = style({
  flexShrink: '0',
  marginBlock: `calc((1lh - ${theme.menu.item.icon}) / 2)`,
  fontSize: theme.menu.item.icon,
  color: 'inherit',
  opacity: 0,
  selectors: {
    ':is([aria-checked="true"], [aria-selected="true"]) &': {
      opacity: 1,
    },
  },
})

export const menuSeparatorClass = style({
  display: 'block',
  gridColumn: menuFullRow,
  padding: '0',
  margin: `${itemPaddingBlock} 0`,
  color: theme.divider.color,
  borderBlockEnd: `${theme.divider.width} ${theme.divider.style}`,
})

export const menuGroupClass = style({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: menuFullRow,
  gap: 'inherit',
})

export const menuGroupHeaderClass = style({
  position: 'sticky',
  insetBlockStart: '0',
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: menuFullRow,
  gap: 'inherit',
  padding: `${itemPaddingBlock} ${theme.menu.item.padding}`,
})

export const menuGroupLabelClass = style({
  gridColumn: menuFullRow,
  font: font(theme.menu.group.font),
  color: theme.menu.group.color,
})

export const menuGroupNestedListClass = style({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: menuFullRow,
  gap: 'inherit',
  padding: '0',
  margin: '0',
})
