import { createTheme } from '@vanilla-extract/css'
import { primitive } from './primitive.css'
import type { Typography } from './primitive.css'

function feedback(color: string, hue: number) {
  return `oklch(from ${color} l c ${hue})`
}

export const [semanticClass, semantic] = createTheme({
  color: {
    background: {
      canvas: `light-dark(${primitive.palette.neutral2}, ${primitive.palette.neutral17})`,
      primary: `light-dark(${primitive.palette.neutral1}, ${primitive.palette.neutral16})`,
      secondary: `light-dark(color-mix(in oklch, ${primitive.palette.neutral1}, ${primitive.palette.neutral2} 55%), ${primitive.palette.neutral15})`,
      tertiary: `light-dark(${primitive.palette.neutral3}, ${primitive.palette.neutral14})`,
      elevated: `light-dark(${primitive.palette.neutral1}, ${primitive.palette.neutral16})`,
      sunken: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[72]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[72]} * 100%), transparent))`,
      inverse: `light-dark(${primitive.palette.neutral16}, ${primitive.palette.neutral1})`,
      transparent: primitive.palette.transparent,
      backdrop: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[15]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[15]} * 100%), transparent))`,
      hover: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[12]} * 100%), transparent))`,
      pressed: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[32]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[32]} * 100%), transparent))`,
      selected: `light-dark(color-mix(in oklch, ${primitive.palette.brand4} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.brand2} calc(${primitive.opacity[15]} * 100%), transparent))`,
      disabled: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[12]} * 100%), transparent))`,
      accent: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand5})`,
    },
    foreground: {
      primary: `light-dark(${primitive.palette.neutral16}, ${primitive.palette.neutral2})`,
      secondary: `light-dark(${primitive.palette.neutral13}, ${primitive.palette.neutral7})`,
      tertiary: `light-dark(${primitive.palette.neutral11}, ${primitive.palette.neutral10})`,
      strong: `light-dark(${primitive.palette.black}, ${primitive.palette.white})`,
      placeholder: `light-dark(${primitive.palette.neutral13}, ${primitive.palette.neutral7})`,
      inverse: `light-dark(${primitive.palette.neutral2}, ${primitive.palette.neutral16})`,
      selected: `light-dark(${primitive.palette.brand5}, ${primitive.palette.brand2})`,
      disabled: `light-dark(${primitive.palette.neutral7}, ${primitive.palette.neutral13})`,
      accent: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand3})`,
      link: {
        default: `light-dark(${primitive.palette.blue4}, ${primitive.palette.blue3})`,
        hover: `light-dark(${primitive.palette.blue5}, ${primitive.palette.blue2})`,
        pressed: `light-dark(${primitive.palette.blue6}, ${primitive.palette.blue1})`,
        visited: `light-dark(oklch(from ${primitive.palette.blue4} calc(l - 0.06) calc(c * 0.77) calc(h + 35)), oklch(from ${primitive.palette.blue3} calc(l + 0.06) calc(c * 0.74) calc(h + 35)))`,
      },
    },
    border: {
      primary: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[15]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[15]} * 100%), transparent))`,
      secondary: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[35]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[35]} * 100%), transparent))`,
      tertiary: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[55]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[55]} * 100%), transparent))`,
      inverse: `light-dark(${primitive.palette.neutral14}, ${primitive.palette.neutral4})`,
      hover: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[55]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[55]} * 100%), transparent))`,
      pressed: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[55]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[55]} * 100%), transparent))`,
      selected: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand5})`,
      disabled: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[15]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[15]} * 100%), transparent))`,
      accent: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand5})`,
    },
    highlight: {
      background: `light-dark(color-mix(in oklch, ${primitive.palette.amber3} calc(${primitive.opacity[35]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.amber4} calc(${primitive.opacity[29]} * 100%), transparent))`,
    },
    selection: {
      background: `light-dark(color-mix(in oklch, ${primitive.palette.brand4} calc(${primitive.opacity[29]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.brand5} calc(${primitive.opacity[49]} * 100%), transparent))`,
    },
    action: {
      neutral: {
        background: {
          default: `light-dark(oklch(from ${primitive.palette.brand4} 0.2400 0.0100 h), oklch(from ${primitive.palette.brand4} 0.8750 0.0070 h))`,
          hover: `light-dark(oklch(from ${primitive.palette.brand4} 0.3550 0.0120 h), oklch(from ${primitive.palette.brand4} 0.9900 0.0030 h))`,
          pressed: `light-dark(oklch(from ${primitive.palette.brand4} 0.1250 0.0080 h), oklch(from ${primitive.palette.brand4} 0.7600 0.0100 h))`,
        },
        foreground: {
          default: `light-dark(oklch(from ${primitive.palette.brand4} 0.2400 0.0100 h), oklch(from ${primitive.palette.brand4} 0.8750 0.0070 h))`,
        },
        contrast: {
          default: `light-dark(${primitive.palette.neutral2}, ${primitive.palette.neutral16})`,
        },
        border: {
          default: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[15]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[15]} * 100%), transparent))`,
          hover: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[55]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[55]} * 100%), transparent))`,
          pressed: `light-dark(color-mix(in oklch, ${primitive.palette.neutral11} calc(${primitive.opacity[55]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.neutral10} calc(${primitive.opacity[55]} * 100%), transparent))`,
        },
      },
      accent: {
        background: {
          default: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand5})`,
          hover: `light-dark(${primitive.palette.brand3}, ${primitive.palette.brand4})`,
          pressed: `light-dark(${primitive.palette.brand5}, ${primitive.palette.brand6})`,
        },
        foreground: {
          default: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand3})`,
        },
        contrast: {
          default: primitive.palette.neutral1,
        },
        border: {
          default: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand5})`,
          hover: `light-dark(${primitive.palette.brand5}, ${primitive.palette.brand6})`,
          pressed: `light-dark(${primitive.palette.brand5}, ${primitive.palette.brand6})`,
        },
      },
      success: {
        background: {
          default: `light-dark(${primitive.palette.green3}, ${primitive.palette.green4})`,
          hover: `light-dark(${primitive.palette.green2}, ${primitive.palette.green3})`,
          pressed: `light-dark(${primitive.palette.green4}, ${primitive.palette.green5})`,
        },
        foreground: {
          default: `light-dark(${primitive.palette.green7}, ${primitive.palette.green4})`,
        },
        contrast: {
          default: primitive.palette.neutral16,
        },
        border: {
          default: `light-dark(${primitive.palette.green3}, ${primitive.palette.green4})`,
          hover: `light-dark(${primitive.palette.green4}, ${primitive.palette.green5})`,
          pressed: `light-dark(${primitive.palette.green4}, ${primitive.palette.green5})`,
        },
      },
      warning: {
        background: {
          default: `light-dark(${primitive.palette.amber3}, ${primitive.palette.amber4})`,
          hover: `light-dark(${primitive.palette.amber2}, ${primitive.palette.amber3})`,
          pressed: `light-dark(${primitive.palette.amber4}, ${primitive.palette.amber5})`,
        },
        foreground: {
          default: `light-dark(${primitive.palette.amber7}, ${primitive.palette.amber4})`,
        },
        contrast: {
          default: primitive.palette.neutral16,
        },
        border: {
          default: `light-dark(${primitive.palette.amber3}, ${primitive.palette.amber4})`,
          hover: `light-dark(${primitive.palette.amber4}, ${primitive.palette.amber5})`,
          pressed: `light-dark(${primitive.palette.amber4}, ${primitive.palette.amber5})`,
        },
      },
      destructive: {
        background: {
          default: `light-dark(${primitive.palette.red4}, ${primitive.palette.red5})`,
          hover: `light-dark(${primitive.palette.red3}, ${primitive.palette.red4})`,
          pressed: `light-dark(${primitive.palette.red5}, ${primitive.palette.red6})`,
        },
        foreground: {
          default: `light-dark(${primitive.palette.red4}, ${primitive.palette.red3})`,
        },
        contrast: {
          default: primitive.palette.neutral1,
        },
        border: {
          default: `light-dark(${primitive.palette.red4}, ${primitive.palette.red5})`,
          hover: `light-dark(${primitive.palette.red5}, ${primitive.palette.red6})`,
          pressed: `light-dark(${primitive.palette.red5}, ${primitive.palette.red6})`,
        },
      },
    },
    feedback: {
      info: {
        background: `light-dark(color-mix(in oklch, ${primitive.palette.blue4} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.blue5} calc(${primitive.opacity[15]} * 100%), transparent))`,
        foreground: `light-dark(${feedback(primitive.palette.blue4, 242.5)}, ${feedback(primitive.palette.blue3, 242.5)})`,
        contrast: primitive.palette.neutral1,
        border: `light-dark(${primitive.palette.blue4}, ${primitive.palette.blue5})`,
      },
      success: {
        background: `light-dark(color-mix(in oklch, ${primitive.palette.green3} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.green4} calc(${primitive.opacity[15]} * 100%), transparent))`,
        foreground: `light-dark(${feedback(primitive.palette.green7, 152.5)}, ${feedback(primitive.palette.green4, 152.5)})`,
        contrast: primitive.palette.neutral16,
        border: `light-dark(${primitive.palette.green3}, ${primitive.palette.green4})`,
      },
      warning: {
        background: `light-dark(color-mix(in oklch, ${primitive.palette.amber3} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.amber4} calc(${primitive.opacity[15]} * 100%), transparent))`,
        foreground: `light-dark(${feedback(primitive.palette.amber7, 64)}, ${feedback(primitive.palette.amber4, 64)})`,
        contrast: primitive.palette.neutral16,
        border: `light-dark(${primitive.palette.amber3}, ${primitive.palette.amber4})`,
      },
      error: {
        background: `light-dark(color-mix(in oklch, ${primitive.palette.red4} calc(${primitive.opacity[12]} * 100%), transparent), color-mix(in oklch, ${primitive.palette.red5} calc(${primitive.opacity[15]} * 100%), transparent))`,
        foreground: `light-dark(${feedback(primitive.palette.red4, 22.5)}, ${feedback(primitive.palette.red3, 22.5)})`,
        contrast: primitive.palette.neutral1,
        border: `light-dark(${primitive.palette.red4}, ${primitive.palette.red5})`,
      },
    },
  },
  opacity: {
    visibility: {
      hidden: primitive.opacity[0],
      visible: primitive.opacity[100],
    },
    emphasis: {
      muted: primitive.opacity[72],
    },
    state: {
      disabled: primitive.opacity[35],
      loading: primitive.opacity[52],
    },
  },
  typography: {
    display: {
      large: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[56],
        lineHeight: primitive.typography.lineHeight[64],
        fontWeight: primitive.typography.fontWeight[700],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing['-3'],
      } satisfies Typography,
      medium: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[48],
        lineHeight: primitive.typography.lineHeight[56],
        fontWeight: primitive.typography.fontWeight[700],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing['-3'],
      } satisfies Typography,
      small: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[40],
        lineHeight: primitive.typography.lineHeight[48],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing['-2'],
      } satisfies Typography,
    },
    heading: {
      1: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[32],
        lineHeight: primitive.typography.lineHeight[40],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing['-2'],
      } satisfies Typography,
      2: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[24],
        lineHeight: primitive.typography.lineHeight[32],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing['-2'],
      } satisfies Typography,
      3: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[20],
        lineHeight: primitive.typography.lineHeight[28],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing['-1'],
      } satisfies Typography,
      4: {
        fontFamily: primitive.typography.fontFamily.display,
        fontSize: primitive.typography.fontSize[16],
        lineHeight: primitive.typography.lineHeight[24],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      5: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[14],
        lineHeight: primitive.typography.lineHeight[20],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      6: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[12],
        lineHeight: primitive.typography.lineHeight[16],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
    },
    body: {
      large: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[16],
        lineHeight: primitive.typography.lineHeight[24],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      medium: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[14],
        lineHeight: primitive.typography.lineHeight[20],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      small: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[12],
        lineHeight: primitive.typography.lineHeight[16],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
    },
    label: {
      large: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[16],
        lineHeight: primitive.typography.lineHeight[24],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      medium: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[14],
        lineHeight: primitive.typography.lineHeight[20],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      small: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[12],
        lineHeight: primitive.typography.lineHeight[16],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
    },
    caption: {
      medium: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[14],
        lineHeight: primitive.typography.lineHeight[20],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      small: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[12],
        lineHeight: primitive.typography.lineHeight[16],
        fontWeight: primitive.typography.fontWeight[600],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
    },
    quote: {
      large: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[16],
        lineHeight: primitive.typography.lineHeight[24],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.italic,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      medium: {
        fontFamily: primitive.typography.fontFamily.sans,
        fontSize: primitive.typography.fontSize[14],
        lineHeight: primitive.typography.lineHeight[20],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.italic,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
    },
    code: {
      large: {
        fontFamily: primitive.typography.fontFamily.monospace,
        fontSize: primitive.typography.fontSize[16],
        lineHeight: primitive.typography.lineHeight[24],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      medium: {
        fontFamily: primitive.typography.fontFamily.monospace,
        fontSize: primitive.typography.fontSize[14],
        lineHeight: primitive.typography.lineHeight[20],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
      small: {
        fontFamily: primitive.typography.fontFamily.monospace,
        fontSize: primitive.typography.fontSize[12],
        lineHeight: primitive.typography.lineHeight[16],
        fontWeight: primitive.typography.fontWeight[400],
        fontWidth: primitive.typography.fontWidth[100],
        fontStyle: primitive.typography.fontStyle.normal,
        fontVariant: primitive.typography.fontVariant.normal,
        letterSpacing: primitive.typography.letterSpacing[0],
      } satisfies Typography,
    },
  },
  spacing: {
    none: primitive.spacing[0],
    inset: {
      small: primitive.spacing[2],
      medium: primitive.spacing['2.5'],
      large: primitive.spacing[3],
    },
    inline: {
      small: primitive.spacing[1],
      medium: primitive.spacing[2],
      large: primitive.spacing[3],
    },
    stack: {
      small: primitive.spacing[2],
      medium: primitive.spacing[4],
      large: primitive.spacing[6],
    },
    cluster: {
      small: primitive.spacing[1],
      medium: primitive.spacing[2],
      large: primitive.spacing[4],
    },
    gutter: {
      small: primitive.spacing[4],
      medium: primitive.spacing[6],
      large: primitive.spacing[8],
    },
    section: {
      small: primitive.spacing[8],
      medium: primitive.spacing[12],
      large: primitive.spacing[16],
    },
    page: {
      small: primitive.spacing[6],
      medium: primitive.spacing[12],
      large: primitive.spacing[24],
    },
  },
  sizing: {
    indicator: {
      small: primitive.sizing[1],
      medium: primitive.sizing['1.5'],
      large: primitive.sizing[2],
    },
    icon: {
      small: primitive.sizing[4],
      medium: primitive.sizing[5],
      large: primitive.sizing[6],
    },
    avatar: {
      small: primitive.sizing[7],
      medium: primitive.sizing[8],
      large: primitive.sizing[9],
    },
    control: {
      small: primitive.sizing[7],
      medium: primitive.sizing[8],
      large: primitive.sizing[10],
    },
    target: {
      small: primitive.sizing[10],
      medium: primitive.sizing[11],
      large: primitive.sizing[12],
    },
    overlay: {
      small: primitive.sizing[50],
      medium: primitive.sizing[80],
      large: primitive.sizing[100],
    },
    container: {
      small: primitive.sizing[60],
      medium: primitive.sizing[120],
      large: primitive.sizing[180],
    },
  },
  radius: {
    none: primitive.radius[0],
    control: primitive.radius[6],
    container: primitive.radius[8],
    overlay: primitive.radius[6],
    full: primitive.radius.full,
  },
  border: {
    divider: {
      width: primitive.border.width[1],
      style: primitive.border.style.solid,
    },
    control: {
      width: primitive.border.width[1],
      style: primitive.border.style.solid,
    },
    container: {
      width: primitive.border.width[1],
      style: primitive.border.style.solid,
    },
    overlay: {
      width: primitive.border.width[1],
      style: primitive.border.style.solid,
    },
    slot: {
      width: primitive.border.width[2],
      style: primitive.border.style.dashed,
    },
  },
  shadow: {
    none: primitive.shadow.none,
    control: primitive.shadow[1],
    raised: primitive.shadow[2],
    floating: primitive.shadow[3],
    overlay: primitive.shadow[4],
    modal: primitive.shadow[5],
    drop: primitive.shadow[6],
  },
  focus: {
    indicator: {
      width: primitive.border.width[2],
      style: primitive.border.style.solid,
      offset: primitive.border.width[2],
      color: {
        default: `light-dark(${primitive.palette.brand4}, ${primitive.palette.brand5})`,
        inverse: `light-dark(${primitive.palette.brand5}, ${primitive.palette.brand4})`,
      },
    },
  },
  filter: {
    none: 'none',
    state: {
      disabled: `saturate(${primitive.filter.saturate[50]}) brightness(${primitive.filter.brightness[95]})`,
    },
    backdrop: {
      overlay: 'none',
      modal: `blur(${primitive.filter.blur[5]})`,
    },
  },
  motion: {
    duration: {
      instant: primitive.motion.duration[0],
      fast: primitive.motion.duration[80],
      normal: primitive.motion.duration[160],
      slow: primitive.motion.duration[240],
      slower: primitive.motion.duration[320],
    },
    delay: {
      none: primitive.motion.delay[0],
      short: primitive.motion.delay[40],
      medium: primitive.motion.delay[80],
      long: primitive.motion.delay[160],
    },
    easing: {
      linear: primitive.motion.easing.linear,
      standard: {
        default: primitive.motion.easing.standard,
        enter: primitive.motion.easing.easeOut,
        exit: primitive.motion.easing.easeIn,
      },
      emphasized: {
        default: primitive.motion.easing.emphasized,
        enter: primitive.motion.easing.decelerate,
        exit: primitive.motion.easing.accelerate,
      },
      expressive: primitive.motion.easing.spring,
    },
    behavior: {
      normal: primitive.motion.behavior.normal,
      allowDiscrete: primitive.motion.behavior.allowDiscrete,
    },
    transition: {
      enter: {
        fade: `${primitive.motion.duration[160]} ${primitive.motion.easing.easeOut} ${primitive.motion.behavior.allowDiscrete}`,
        scale: `${primitive.motion.duration[240]} ${primitive.motion.easing.decelerate} ${primitive.motion.behavior.allowDiscrete}`,
        slide: `${primitive.motion.duration[240]} ${primitive.motion.easing.decelerate} ${primitive.motion.behavior.allowDiscrete}`,
        expand: `${primitive.motion.duration[240]} ${primitive.motion.easing.decelerate} ${primitive.motion.behavior.allowDiscrete}`,
      },
      exit: {
        fade: `${primitive.motion.duration[80]} ${primitive.motion.easing.easeIn} ${primitive.motion.behavior.allowDiscrete}`,
        scale: `${primitive.motion.duration[80]} ${primitive.motion.easing.accelerate} ${primitive.motion.behavior.allowDiscrete}`,
        slide: `${primitive.motion.duration[160]} ${primitive.motion.easing.accelerate} ${primitive.motion.behavior.allowDiscrete}`,
        collapse: `${primitive.motion.duration[160]} ${primitive.motion.easing.accelerate} ${primitive.motion.behavior.allowDiscrete}`,
      },
    },
  },
})
