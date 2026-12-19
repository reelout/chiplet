import { createTheme } from '@vanilla-extract/css'
import type { CSSProperties } from 'react'
import { BASE_COLOR, BLACK, TRANSPARENT, WHITE } from './color'

/**
 * https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font
 */
export type Typography = Pick<
  CSSProperties,
  | 'fontFamily'
  | 'fontSize'
  | 'lineHeight'
  | 'fontWeight'
  | 'fontWidth'
  | 'fontStyle'
  | 'fontVariant'
  | 'letterSpacing'
>

const sansFontFamily = `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Helvetica, Arial, sans-serif`

const lightShadow1 = 'color-mix(in oklch, oklch(0.536545 0 0) calc(0.09 * 100%), transparent)'
const darkShadow1 = 'color-mix(in oklch, oklch(0.6032725 0 0) calc(0.09 * 100%), transparent)'
const lightShadow2 = 'color-mix(in oklch, oklch(0.536545 0 0) calc(0.29 * 100%), transparent)'
const darkShadow2 = 'color-mix(in oklch, oklch(0.6032725 0 0) calc(0.29 * 100%), transparent)'
const lightShadow3 = 'color-mix(in oklch, oklch(0.536545 0 0) calc(0.49 * 100%), transparent)'
const darkShadow3 = 'color-mix(in oklch, oklch(0.6032725 0 0) calc(0.49 * 100%), transparent)'

export const [primitiveClass, primitive] = createTheme({
  palette: {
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

    // 品牌基准色阶（定制主题时覆盖此组即可）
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
    blue4: 'oklch(0.5499 0.2071 264.82)',
    blue5: 'oklch(0.4899 0.1970 264.82)',
    blue6: 'oklch(0.4299 0.1820 264.82)',
    blue7: 'oklch(0.3699 0.1640 264.82)',
  },
  opacity: {
    0: '0',
    9: '0.09', // 草稿 shadow1 / shadow4
    12: '0.12', // 草稿 background1 / background5
    15: '0.15', // 草稿 border1 / border4 / overlay1 / overlay2
    29: '0.29', // 草稿 shadow2 / shadow5
    32: '0.32', // 草稿 background2 / background6
    35: '0.35', // 草稿 border2 / border5
    49: '0.49', // 草稿 shadow3 / shadow6
    52: '0.52', // 草稿 background3 / background7
    55: '0.55', // 草稿 border3 / border6
    72: '0.72', // 草稿 background4 / background8
    100: '1',
  },
  typography: {
    fontFamily: {
      display: `'Avenir Next', 'Proxima Nova', ${sansFontFamily}`,
      sans: sansFontFamily,
      serif: `ui-serif, 'New York', Georgia, Cambria, 'Times New Roman', Times, serif`,
      monospace: `ui-monospace, Consolas, Menlo, Monaco, 'Roboto Mono', Courier, monospace`,
    },
    fontSize: {
      12: '0.75rem', // 12px (草稿 body3 / caption2 / button3)
      14: '0.875rem', // 14px (草稿 body2 / caption1 / quote2 / code2 / button2)
      16: '1rem', // 16px (草稿 heading4 / body1 / quote1 / code1 / button1)
      20: '1.25rem', // 20px (草稿 heading3)
      24: '1.5rem', // 24px (草稿 heading2)
      28: '1.75rem', // 28px (推算)
      32: '2rem', // 32px (草稿 heading1)
      40: '2.5rem', // 40px (推算 display.small)
      48: '3rem', // 48px (推算 display.medium)
      56: '3.5rem', // 56px (推算 display.large)
    },
    lineHeight: {
      16: '1rem', // 16px -> 对应 fontSize[12]
      20: '1.25rem', // 20px -> 对应 fontSize[14]
      24: '1.5rem', // 24px -> 对应 fontSize[16]
      28: '1.75rem', // 28px -> 对应 fontSize[20]
      32: '2rem', // 32px -> 对应 fontSize[24]
      36: '2.25rem', // 36px -> 对应 fontSize[28]
      40: '2.5rem', // 40px -> 对应 fontSize[32]
      48: '3rem', // 48px -> 对应 fontSize[40]
      56: '3.5rem', // 56px -> 对应 fontSize[48]
      64: '4rem', // 64px -> 对应 fontSize[56]
    },
    fontWeight: {
      300: '300',
      400: '400', // 草稿 body / quote / code
      500: '500',
      600: '600', // 草稿 heading / caption / button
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
      italic: 'italic', // 草稿 quote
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
    '0.5': '0.125rem', // 2px (推算微间距)
    1: '0.25rem', // 4px (草稿 gap.small)
    '1.5': '0.375rem', // 6px
    2: '0.5rem', // 8px (草稿 gap.medium / padding.small)
    '2.5': '0.625rem', // 10px (草稿 padding.medium)
    3: '0.75rem', // 12px (草稿 gap.large / padding.large / margin.small)
    4: '1rem', // 16px (推算过渡阶)
    5: '1.25rem', // 20px (推算过渡阶)
    6: '1.5rem', // 24px (草稿 margin.medium)
    7: '1.75rem', // 28px
    8: '2rem', // 32px (推算过渡阶)
    9: '2.25rem', // 36px
    10: '2.5rem', // 40px
    12: '3rem', // 48px (草稿 margin.large)
    16: '4rem', // 64px (推算 section.large)
    24: '6rem', // 96px (推算 page.large)
  },
  sizing: {
    0: '0rem',
    1: '0.25rem', // 4px (indicator.small / track.small)
    '1.5': '0.375rem', // 6px (indicator.medium / track.medium)
    2: '0.5rem', // 8px (indicator.large / track.large)
    3: '0.75rem', // 12px
    4: '1rem', // 16px (草稿 width.small / typography.lineHeight[1])
    5: '1.25rem', // 20px (草稿 width.medium / typography.lineHeight[2])
    6: '1.5rem', // 24px (草稿 width.large / typography.lineHeight[3])
    7: '1.75rem', // 28px (草稿 height.small)
    8: '2rem', // 32px (草稿 height.medium)
    9: '2.25rem', // 36px
    10: '2.5rem', // 40px (草稿 height.large)
    11: '2.75rem', // 44px (推算 WCAG 2.5.5 touch-target)
    12: '3rem', // 48px (推算)
    16: '4rem', // 64px (推算)
    20: '5rem', // 80px
    30: '7.5rem', // 120px
    40: '10rem', // 160px (推算)
    50: '12.5rem', // 200px (overlay.small)
    60: '15rem', // 240px (container.small)
    70: '17.5rem', // 280px
    80: '20rem', // 320px (overlay.medium)
    90: '22.5rem', // 360px
    100: '25rem', // 400px (overlay.large)
    120: '30rem', // 480px (container.medium)
    160: '40rem', // 640px
    180: '45rem', // 720px (container.large)
    200: '50rem', // 800px
    240: '60rem', // 960px
    300: '75rem', // 1200px
  },
  radius: {
    0: '0rem',
    2: '0.125rem', // 2px (推算)
    4: '0.25rem', // 4px (草稿 radius.small)
    6: '0.375rem', // 6px (草稿 radius.medium)
    8: '0.5rem', // 8px (草稿 radius.large)
    10: '0.625rem', // 10px (推算)
    12: '0.75rem', // 12px (推算)
    16: '1rem', // 16px (推算)
    20: '1.25rem', // 20px (推算)
    24: '1.5rem', // 24px (推算)
    full: '9999rem',
  },
  border: {
    width: {
      0: '0rem',
      1: '0.0625rem', // 1px (草稿 border.small / border.medium / outline.small)
      2: '0.125rem', // 2px (草稿 border.large / outline.medium / outline.large)
      3: '0.1875rem', // 3px (推算)
      4: '0.25rem', // 4px (推算)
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
    4: `0 0 2rem light-dark(${lightShadow2}, ${darkShadow2})`,
    5: `0 0.5rem 3rem 0.25rem light-dark(${lightShadow2}, ${darkShadow2})`,
    6: `0.125rem 0.125rem 0 light-dark(${lightShadow3}, ${darkShadow3})`,
  },
  filter: {
    blur: {
      0: '0rem',
      4: '0.25rem', // 4px
      5: '0.3125rem', // 5px (草稿 filter.blur)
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
      80: '80ms', // 草稿 fast
      160: '160ms', // 草稿 default
      240: '240ms', // 草稿 slow
      320: '320ms', // 草稿 slowest
      480: '480ms', // 推算（6 × 80ms）
      640: '640ms', // 推算（8 × 80ms）
    },
    delay: {
      0: '0ms',
      40: '40ms', // 推算（0.5 × 80ms）
      80: '80ms', // 推算（1 × 80ms）
      160: '160ms', // 推算（2 × 80ms）
      240: '240ms', // 推算（3 × 80ms）
    },
    easing: {
      linear: 'linear',
      easeIn: 'ease-in',
      easeOut: 'ease-out', // 草稿默认缓动
      easeInOut: 'ease-in-out',
      standard: 'cubic-bezier(0.2, 0, 0, 1)',
      emphasized: 'cubic-bezier(0.4, 0, 0.2, 1)',
      decelerate: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
      accelerate: 'cubic-bezier(0.3, 0, 0.8, 0.15)',
      spring: `linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.107, 1.118 24.4%, 1.111, 1.095, 1.059 31.3%, 1.015 35.8%, 0.996, 0.985 41.2%, 0.984, 0.996 50.8%, 1.002 58.1%, 1)`,
    },
    behavior: {
      normal: 'normal',
      allowDiscrete: 'allow-discrete', // 草稿离散属性过渡支持
    },
  },
})
