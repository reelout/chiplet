import { createVar, globalStyle, style, type StyleRule } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { outline } from '../../../theme/global.css'
import { theme } from '../../../theme/theme'

const gap = createVar()
const width = createVar()
const height = createVar()
const size = createVar()
const target = createVar()
const padding = createVar()
const color = createVar()
const colorHover = createVar()
const colorPressed = createVar()
const colorChecked = createVar()
const colorCheckedHover = createVar()
const colorCheckedPressed = createVar()
const colorDisabled = createVar()
const cursor = createVar()
const cursorDisabled = createVar()
const background = createVar()
const backgroundHover = createVar()
const backgroundChecked = createVar()
const backgroundCheckedHover = createVar()
const backgroundDisabled = createVar()
const scale = createVar()
const scalePressed = createVar()
const scaleDisabled = createVar()
const translate = createVar()
const translateChecked = createVar()
const transition = createVar()

type ToggleTokens = {
  small: string
  medium: string
  large: string
  radius: string
  background: string
  foreground: {
    unchecked: string
    uncheckedHover: string
    uncheckedPressed: string
    checked: string
    checkedHover: string
    checkedPressed: string
    disabled: string
  }
  transition: {
    duration: string
    easing: string
  }
}

export const CheckboxGroupStyle = style({
  vars: {
    [gap]: theme.checkbox.group.gap,
  },
  display: 'flex',
  flexDirection: 'column',
  gap,
  padding: 'unset',
  margin: 'unset',
  border: 'unset',
})

export const RadioGroupStyle = style({
  vars: {
    [gap]: theme.radio.group.gap,
  },
  display: 'flex',
  flexDirection: 'column',
  gap,
  padding: 'unset',
  margin: 'unset',
  border: 'unset',
})

function createToggleStyle(tokens: ToggleTokens) {
  const ToggleStyle = recipe({
    base: {
      vars: {
        [color]: tokens.foreground.unchecked,
        [colorHover]: tokens.foreground.uncheckedHover,
        [colorPressed]: tokens.foreground.uncheckedPressed,
        [colorChecked]: tokens.foreground.checked,
        [colorCheckedHover]: tokens.foreground.checkedHover,
        [colorCheckedPressed]: tokens.foreground.checkedPressed,
        [colorDisabled]: tokens.foreground.disabled,
        [cursor]: 'pointer',
        [cursorDisabled]: 'not-allowed',
        [transition]: `${tokens.transition.duration} ${tokens.transition.easing}`,
      },
      position: 'relative',
      boxSizing: 'border-box',
      display: 'inline-flex',
      flexShrink: '0',
      placeContent: 'center',
      placeItems: 'center',
      inlineSize: size,
      aspectRatio: '1 / 1',
      verticalAlign: 'top',
      borderRadius: tokens.radius,
      color,
      cursor,
      background: tokens.background,
      outlineOffset: theme.focus.indicator.offset,
      transition,
      selectors: {
        // https://kizu.dev/label-to-input/
        '&:has(:hover, :focus-visible)': {
          vars: {
            [color]: colorHover,
          },
        },
        // https://larsmagnus.co/blog/focus-visible-within-the-missing-pseudo-class#using-has-to-emulate-focus-visible-within
        '&:has(:focus-visible)': {
          outline,
        },
        '&:has(:active)': {
          vars: {
            [color]: colorPressed,
          },
        },
        '&:has(:indeterminate, :checked)': {
          vars: {
            [color]: colorChecked,
          },
        },
        '&:has(:indeterminate, :checked):where(:has(:hover, :focus-visible))': {
          vars: {
            [color]: colorCheckedHover,
          },
        },
        '&:has(:indeterminate, :checked):where(:has(:active))': {
          vars: {
            [color]: colorCheckedPressed,
          },
        },
        '&:has(:disabled)': {
          vars: {
            [color]: colorDisabled,
            [cursor]: cursorDisabled,
          },
        },
      },
    },
    variants: {
      size: {
        small: {
          vars: {
            [size]: tokens.small,
            [target]: theme.sizing.target.small,
          },
        },
        medium: {
          vars: {
            [size]: tokens.medium,
            [target]: theme.sizing.target.medium,
          },
        },
        large: {
          vars: {
            [size]: tokens.large,
            [target]: theme.sizing.target.large,
          },
        },
      },
    },
  })

  globalStyle(`${ToggleStyle.classNames.base} > input`, {
    position: 'absolute',
    inset: `calc((${size} - ${target}) / 2)`,
    margin: '0',
    appearance: 'none',
    cursor: 'inherit',
    outlineColor: 'transparent',
    borderRadius: '50%',
  })

  return ToggleStyle
}

export const CheckboxStyle = createToggleStyle(theme.checkbox)
export const RadioStyle = createToggleStyle(theme.radio)

const CheckboxIconStyle = style({
  position: 'absolute',
  inset: 'auto',
  inlineSize: '100%',
  color: 'transparent',
  pointerEvents: 'none',
  transition: 'inherit',
})

const CheckboxIconShownStyle: StyleRule = {
  color: 'inherit',
}

export const CheckboxUncheckedIconStyle = style([
  CheckboxIconStyle,
  {
    selectors: {
      ':not(:checked, :indeterminate) ~ &': CheckboxIconShownStyle,
    },
  },
])

export const CheckboxIndeterminateIconStyle = style([
  CheckboxIconStyle,
  {
    selectors: {
      ':indeterminate ~ &': CheckboxIconShownStyle,
    },
  },
])

export const CheckboxCheckedIconStyle = style([
  CheckboxIconStyle,
  {
    selectors: {
      ':checked ~ &': CheckboxIconShownStyle,
    },
  },
])

export const RadioUncheckedIconStyle = style([CheckboxIconStyle, CheckboxIconShownStyle])

export const RadioCheckedIconStyle = style([
  CheckboxIconStyle,
  CheckboxIconShownStyle,
  {
    scale: 0,
    selectors: {
      ':checked ~ &': {
        scale: 1,
      },
    },
  },
])

export const SwitchStyle = recipe({
  base: {
    vars: {
      [padding]: theme.switch.track.padding,
      [color]: theme.switch.thumb.background,
      [colorChecked]: theme.switch.thumb.backgroundChecked,
      [colorDisabled]: theme.switch.thumb.backgroundDisabled,
      [cursor]: 'pointer',
      [cursorDisabled]: 'not-allowed',
      [background]: theme.switch.track.background,
      [backgroundHover]: theme.switch.track.backgroundHover,
      [backgroundChecked]: theme.switch.track.backgroundChecked,
      [backgroundCheckedHover]: theme.switch.track.backgroundCheckedHover,
      [backgroundDisabled]: theme.switch.track.backgroundDisabled,
      [scale]: '1',
      [scalePressed]: '1.25',
      [scaleDisabled]: '1',
      [translate]: padding,
      [translateChecked]: `calc(${width} - ${size} * ${scale} - ${padding})`,
      [transition]: `${theme.switch.transition.duration} ${theme.switch.transition.easing}`,
    },
    position: 'relative',
    boxSizing: 'border-box',
    display: 'inline-flex',
    flexShrink: '0',
    placeContent: 'center',
    placeItems: 'center',
    inlineSize: width,
    blockSize: height,
    padding,
    color,
    cursor,
    outlineOffset: theme.focus.indicator.offset,
    background,
    borderRadius: theme.switch.track.radius,
    transition: `background-color ${transition}, color ${transition}`,
    '::after': {
      position: 'absolute',
      insetInlineStart: '0',
      inlineSize: `calc(${size} * ${scale})`,
      blockSize: size,
      pointerEvents: 'none',
      content: '',
      background: 'currentcolor',
      borderRadius: theme.switch.thumb.radius,
      boxShadow: theme.switch.thumb.shadow,
      translate,
      transition: `translate ${transition}, inline-size ${transition}`,
    },
    selectors: {
      '&:has(:hover)': {
        vars: {
          [background]: backgroundHover,
        },
      },
      '&:has(:focus-visible)': {
        outline,
      },
      '&:has(:active)': {
        vars: {
          [scale]: scalePressed,
        },
      },
      '&:has(:checked)': {
        vars: {
          [color]: colorChecked,
          [background]: backgroundChecked,
          [translate]: translateChecked,
        },
      },
      '&:has(:checked):where(:has(:hover))': {
        vars: {
          [background]: backgroundCheckedHover,
        },
      },
      '&:has(:disabled)': {
        vars: {
          [color]: colorDisabled,
          [cursor]: cursorDisabled,
          [background]: backgroundDisabled,
          [scale]: scaleDisabled,
        },
      },
    },
  },
  variants: {
    size: {
      small: {
        vars: {
          [width]: theme.switch.track.small.width,
          [height]: theme.switch.track.small.height,
          [size]: theme.switch.thumb.small,
          [target]: theme.sizing.target.small,
        },
      },
      medium: {
        vars: {
          [width]: theme.switch.track.medium.width,
          [height]: theme.switch.track.medium.height,
          [size]: theme.switch.thumb.medium,
          [target]: theme.sizing.target.medium,
        },
      },
      large: {
        vars: {
          [width]: theme.switch.track.large.width,
          [height]: theme.switch.track.large.height,
          [size]: theme.switch.thumb.large,
          [target]: theme.sizing.target.large,
        },
      },
    },
  },
})

export const SwitchInputStyle = style({
  position: 'absolute',
  insetBlock: `calc((${height} - ${target}) / 2)`,
  insetInline: `calc((${width} - ${target}) / 2)`,
  margin: '0',
  appearance: 'none',
  cursor: 'inherit',
  opacity: '0',
})
