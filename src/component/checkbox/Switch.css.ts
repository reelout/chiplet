import { createVar, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { focusRing } from '../../theme/rule'
import { theme } from '../../theme/theme.css'

const trackWidthVar = createVar()
const trackHeightVar = createVar()
const trackPaddingVar = createVar()
const thumbSizeVar = createVar()
const thumbScaleVar = createVar()
const thumbOffsetVar = createVar()
const dirFactorVar = createVar()

export const switchRecipe = recipe({
  base: {
    vars: {
      [trackPaddingVar]: `calc((${trackHeightVar} - ${thumbSizeVar}) / 2)`,
      [thumbScaleVar]: '1',
      [thumbOffsetVar]: trackPaddingVar,
      [dirFactorVar]: '1',
    },
    position: 'relative',
    boxSizing: 'border-box',
    display: 'inline-flex',
    flexShrink: '0',
    placeContent: 'center',
    placeItems: 'center',
    inlineSize: trackWidthVar,
    blockSize: trackHeightVar,
    padding: trackPaddingVar,
    color: theme.switch.thumb.background,
    cursor: 'pointer',
    background: theme.switch.track.background,
    borderRadius: theme.radius.full,
    transition: theme.switch.transition,
    transitionProperty: 'background-color, color',
    '::after': {
      position: 'absolute',
      insetInlineStart: '0',
      inlineSize: `calc(${thumbSizeVar} * ${thumbScaleVar})`,
      blockSize: thumbSizeVar,
      pointerEvents: 'none',
      content: '',
      background: 'currentcolor',
      borderRadius: theme.radius.full,
      boxShadow: theme.switch.thumb.shadow,
      translate: `calc(${dirFactorVar} * ${thumbOffsetVar})`,
      transition: theme.switch.transition,
      transitionProperty: 'translate, inline-size',
    },
    '@media': {
      '(forced-colors: active)': {
        outline: '0.0625rem solid CanvasText',
        outlineOffset: theme.focus.indicator.offset,
        '::after': {
          backgroundColor: 'CanvasText',
          boxShadow: 'none',
        },
      },
    },
    selectors: {
      '&:dir(rtl)': {
        vars: {
          [dirFactorVar]: '-1',
        },
      },
      '&:has(:focus-visible)': focusRing(),
      '&:has(:active)': {
        vars: {
          [thumbScaleVar]: '1.25',
        },
      },
      '&:has(:checked)': {
        vars: {
          [thumbOffsetVar]: `calc(${trackWidthVar} - ${thumbSizeVar} * ${thumbScaleVar} - ${trackPaddingVar})`,
        },
        color: theme.switch.thumb.backgroundChecked,
        background: theme.switch.track.backgroundChecked,
      },
      '&:has(:checked):where(:has(:hover))': {
        background: theme.switch.track.backgroundCheckedHover,
      },
      '&:has(:disabled)': {
        vars: {
          [thumbScaleVar]: '1',
        },
        color: theme.switch.thumb.backgroundDisabled,
        cursor: 'not-allowed',
        background: theme.switch.track.backgroundDisabled,
      },
    },
  },
  variants: {
    size: {
      small: {
        vars: {
          [trackWidthVar]: theme.switch.track.small.width,
          [trackHeightVar]: theme.switch.track.small.height,
          [thumbSizeVar]: theme.switch.thumb.small,
        },
      },
      medium: {
        vars: {
          [trackWidthVar]: theme.switch.track.medium.width,
          [trackHeightVar]: theme.switch.track.medium.height,
          [thumbSizeVar]: theme.switch.thumb.medium,
        },
      },
      large: {
        vars: {
          [trackWidthVar]: theme.switch.track.large.width,
          [trackHeightVar]: theme.switch.track.large.height,
          [thumbSizeVar]: theme.switch.thumb.large,
        },
      },
    },
  },
})

export const switchInputClass = style({
  position: 'absolute',
  insetBlock: `calc((${trackHeightVar} - ${theme.switch.target}) / 2)`,
  insetInline: `calc((${trackWidthVar} - ${theme.switch.target}) / 2)`,
  margin: '0',
  appearance: 'none',
  cursor: 'inherit',
  opacity: '0',
})
