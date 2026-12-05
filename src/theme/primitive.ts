import type { CSSProperties } from 'react'
import { BASE_COLOR, BLACK, TRANSPARENT, WHITE } from './color'

/**
 * https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font
 */
export type Typography = Pick<
  CSSProperties,
  | 'fontFamily'
  | 'fontSize'
  | 'fontWidth'
  | 'fontStyle'
  | 'fontVariant'
  | 'fontWeight'
  | 'lineHeight'
>

const sansFontFamily = `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Helvetica, Arial, sans-serif`

const palette = {
  white: WHITE,
  black: BLACK,
  transparent: TRANSPARENT,

  neutral1: 'oklch(1 0 0)',
  neutral2: 'oklch(0.95875 0 0)',
  neutral3: 'oklch(0.9175 0 0)',
  neutral4: 'oklch(0.87625 0 0)',
  neutral5: 'oklch(0.835 0 0)',
  neutral6: 'oklch(0.79375 0 0)',
  neutral7: 'oklch(0.7525 0 0)',
  neutral8: 'oklch(0.71125 0 0)',
  neutral9: 'oklch(0.67 0 0)',
  neutral10: 'oklch(0.6032725 0 0)',
  neutral11: 'oklch(0.536545 0 0)',
  neutral12: 'oklch(0.4698175 0 0)',
  neutral13: 'oklch(0.40309 0 0)',
  neutral14: 'oklch(0.3363625 0 0)',
  neutral15: 'oklch(0.269635 0 0)',
  neutral16: 'oklch(0.2029075 0 0)',
  neutral17: 'oklch(0.13618 0 0)',

  // brand drives action colors; blue is the fixed link/feedback scale.
  brand1: 'oklch(0.7299 0.1380 264.82)',
  brand2: 'oklch(0.6699 0.1660 264.82)',
  brand3: 'oklch(0.6099 0.1900 264.82)',
  brand4: BASE_COLOR,
  brand5: 'oklch(0.4899 0.1970 264.82)',
  brand6: 'oklch(0.4299 0.1820 264.82)',
  brand7: 'oklch(0.3699 0.1640 264.82)',

  red1: 'oklch(0.7450 0.1500 25.00)',
  red2: 'oklch(0.6850 0.1820 25.00)',
  red3: 'oklch(0.6250 0.2060 25.00)',
  red4: 'oklch(0.5650 0.2150 25.00)',
  red5: 'oklch(0.5050 0.1980 25.00)',
  red6: 'oklch(0.4450 0.1740 25.00)',
  red7: 'oklch(0.3850 0.1500 25.00)',

  amber1: 'oklch(0.9050 0.0840 79.50)',
  amber2: 'oklch(0.8450 0.1400 79.50)',
  amber3: 'oklch(0.7850 0.1600 79.50)',
  amber4: 'oklch(0.7250 0.1480 79.50)',
  amber5: 'oklch(0.6650 0.1340 79.50)',
  amber6: 'oklch(0.6050 0.1200 79.50)',
  amber7: 'oklch(0.5450 0.1060 79.50)',

  green1: 'oklch(0.8650 0.1600 149.00)',
  green2: 'oklch(0.8050 0.1760 149.00)',
  green3: 'oklch(0.7450 0.1840 149.00)',
  green4: 'oklch(0.6850 0.1740 149.00)',
  green5: 'oklch(0.6250 0.1600 149.00)',
  green6: 'oklch(0.5650 0.1440 149.00)',
  green7: 'oklch(0.5050 0.1260 149.00)',

  blue1: 'oklch(0.7299 0.1380 264.82)',
  blue2: 'oklch(0.6699 0.1660 264.82)',
  blue3: 'oklch(0.6099 0.1900 264.82)',
  blue4: BASE_COLOR,
  blue5: 'oklch(0.4899 0.1970 264.82)',
  blue6: 'oklch(0.4299 0.1820 264.82)',
  blue7: 'oklch(0.3699 0.1640 264.82)',
}

const opacity = {
  0: '0',
  9: '0.09',
  12: '0.12',
  15: '0.15',
  29: '0.29',
  32: '0.32',
  35: '0.35',
  49: '0.49',
  52: '0.52',
  55: '0.55',
  72: '0.72',
  100: '1',
}

const lightShadow1 = `color-mix(in oklch, ${palette.neutral11} calc(${opacity[9]} * 100%), transparent)`
const darkShadow1 = `color-mix(in oklch, ${palette.neutral10} calc(${opacity[9]} * 100%), transparent)`
const lightShadow3 = `color-mix(in oklch, ${palette.neutral11} calc(${opacity[49]} * 100%), transparent)`
const darkShadow3 = `color-mix(in oklch, ${palette.neutral10} calc(${opacity[49]} * 100%), transparent)`

export const primitive = {
  palette,
  opacity,
  typography: {
    fontFamily: {
      display: `'Avenir Next', 'Proxima Nova', ${sansFontFamily}`,
      sans: sansFontFamily,
      serif: `ui-serif, 'New York', Georgia, Cambria, 'Times New Roman', Times, serif`,
      monospace: `ui-monospace, Consolas, Menlo, Monaco, 'Roboto Mono', Courier, monospace`,
    },
    fontSize: {
      12: '0.75rem', // 12px
      14: '0.875rem', // 14px
      16: '1rem', // 16px
      20: '1.25rem', // 20px
      24: '1.5rem', // 24px
      28: '1.75rem', // 28px (derived)
      32: '2rem', // 32px
      40: '2.5rem', // 40px (derived from display.small)
      48: '3rem', // 48px (derived from display.medium)
      56: '3.5rem', // 56px (derived from display.large)
    },
    lineHeight: {
      16: '1rem', // 16px -> maps to fontSize[12]
      20: '1.25rem', // 20px -> maps to fontSize[14]
      24: '1.5rem', // 24px -> maps to fontSize[16]
      28: '1.75rem', // 28px -> maps to fontSize[20]
      32: '2rem', // 32px -> maps to fontSize[24]
      36: '2.25rem', // 36px -> maps to fontSize[28]
      40: '2.5rem', // 40px -> maps to fontSize[32]
      48: '3rem', // 48px -> maps to fontSize[40]
      56: '3.5rem', // 56px -> maps to fontSize[48]
      64: '4rem', // 64px -> maps to fontSize[56]
    },
    fontWeight: {
      300: '300',
      400: '400',
      500: '500',
      600: '600',
      700: '700',
    },
    fontWidth: {
      75: '75%',
      87.5: '87.5%',
      100: '100%',
      112.5: '112.5%',
      125: '125%',
    },
    fontStyle: {
      normal: 'normal',
      italic: 'italic',
      oblique: 'oblique',
    },
    fontVariant: {
      normal: 'normal',
      tabular: 'tabular-nums',
      smallCaps: 'small-caps',
    },
    letterSpacing: {
      '-3': '-0.04em',
      '-2': '-0.02em',
      '-1': '-0.01em',
      0: '0em',
      1: '0.02em',
      2: '0.05em',
    },
  },
  spacing: {
    0: '0rem',
    '0.5': '0.125rem', // 2px (derived micro spacing)
    1: '0.25rem', // 4px
    '1.5': '0.375rem', // 6px
    2: '0.5rem', // 8px
    '2.5': '0.625rem', // 10px
    3: '0.75rem', // 12px
    4: '1rem', // 16px (derived transitional step)
    5: '1.25rem', // 20px (derived transitional step)
    6: '1.5rem', // 24px
    7: '1.75rem', // 28px
    8: '2rem', // 32px (derived transitional step)
    9: '2.25rem', // 36px
    10: '2.5rem', // 40px
    12: '3rem', // 48px
    16: '4rem', // 64px (derived section.large)
    24: '6rem', // 96px (derived page.large)
  },
  sizing: {
    0: '0rem',
    1: '0.25rem', // 4px (indicator.small / track.small)
    '1.5': '0.375rem', // 6px (indicator.medium / track.medium)
    2: '0.5rem', // 8px (indicator.large / track.large)
    3: '0.75rem', // 12px
    4: '1rem', // 16px
    5: '1.25rem', // 20px
    6: '1.5rem', // 24px
    7: '1.75rem', // 28px
    8: '2rem', // 32px
    9: '2.25rem', // 36px
    10: '2.5rem', // 40px
    11: '2.75rem', // 44px (derived WCAG 2.5.5 touch-target)
    12: '3rem', // 48px (derived)
    16: '4rem', // 64px (derived)
    20: '5rem', // 80px
    30: '7.5rem', // 120px
    40: '10rem', // 160px (derived)
    50: '12.5rem', // 200px (overlay.small)
    60: '15rem', // 240px
    70: '17.5rem', // 280px
    80: '20rem', // 320px (overlay.medium)
    90: '22.5rem', // 360px
    100: '25rem', // 400px (overlay.large / container.small)
    120: '30rem', // 480px
    140: '35rem', // 560px (container.medium)
    160: '40rem', // 640px
    180: '45rem', // 720px (container.large)
    200: '50rem', // 800px
    240: '60rem', // 960px
    300: '75rem', // 1200px
  },
  radius: {
    0: '0rem',
    2: '0.125rem', // 2px (derived)
    4: '0.25rem', // 4px
    6: '0.375rem', // 6px
    8: '0.5rem', // 8px
    10: '0.625rem', // 10px (derived)
    12: '0.75rem', // 12px (derived)
    16: '1rem', // 16px (derived)
    20: '1.25rem', // 20px (derived)
    24: '1.5rem', // 24px (derived)
    full: 'calc(infinity * 1px)',
  },
  border: {
    width: {
      0: '0rem',
      1: '0.0625rem', // 1px
      2: '0.125rem', // 2px
      3: '0.1875rem', // 3px (derived)
      4: '0.25rem', // 4px (derived)
    },
    style: {
      none: 'none',
      solid: 'solid',
      dashed: 'dashed',
      dotted: 'dotted',
    },
  },
  shadow: {
    none: 'none',
    1: `0 0.125rem 0.25rem light-dark(${lightShadow1}, ${darkShadow1})`,
    2: `0 0.25rem 0.5rem 0.0625rem light-dark(${lightShadow1}, ${darkShadow1})`,
    3: `0 0 1rem 0.125rem light-dark(${lightShadow1}, ${darkShadow1})`,
    4: `0 0 1.5rem light-dark(${lightShadow1}, ${darkShadow1})`,
    5: `0 0 2rem light-dark(${lightShadow1}, ${darkShadow1})`,
    6: `0.125rem 0.125rem 0 light-dark(${lightShadow3}, ${darkShadow3})`,
  },
  filter: {
    blur: {
      0: '0rem',
      4: '0.25rem', // 4px
      5: '0.3125rem', // 5px
      6: '0.375rem', // 6px
      8: '0.5rem', // 8px
      10: '0.625rem', // 10px
      12: '0.75rem', // 12px
      16: '1rem', // 16px
      20: '1.25rem', // 20px
      24: '1.5rem', // 24px
    },
    brightness: {
      75: '0.75',
      90: '0.9',
      95: '0.95',
      100: '1',
      105: '1.05',
      110: '1.1',
      125: '1.25',
    },
    saturate: {
      0: '0',
      50: '0.5',
      100: '1',
      125: '1.25',
      150: '1.5',
      200: '2',
    },
  },
  motion: {
    duration: {
      0: '0ms',
      80: '80ms',
      160: '160ms',
      240: '240ms',
      320: '320ms',
      480: '480ms', // derived (6 × 80ms)
      640: '640ms', // derived (8 × 80ms)
    },
    delay: {
      0: '0ms',
      40: '40ms', // derived (0.5 × 80ms)
      80: '80ms', // derived (1 × 80ms)
      160: '160ms', // derived (2 × 80ms)
      240: '240ms', // derived (3 × 80ms)
    },
    easing: {
      linear: 'linear',
      easeIn: 'ease-in',
      easeOut: 'ease-out', // default easing
      easeInOut: 'ease-in-out',
      standard: 'cubic-bezier(0.2, 0, 0, 1)',
      emphasized: 'cubic-bezier(0.4, 0, 0.2, 1)',
      decelerate: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
      accelerate: 'cubic-bezier(0.3, 0, 0.8, 0.15)',
      spring: `linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.107, 1.118 24.4%, 1.111, 1.095, 1.059 31.3%, 1.015 35.8%, 0.996, 0.985 41.2%, 0.984, 0.996 50.8%, 1.002 58.1%, 1)`,
    },
    behavior: {
      normal: 'normal',
      allowDiscrete: 'allow-discrete', // discrete transition support
    },
  },
} as const
