import { createTheme } from '@vanilla-extract/css'
import { primitive } from './primitive'
import { semantic } from './semantic.css'

type ActionColor = keyof typeof semantic.color.action

function primary(color: ActionColor) {
  const palette = semantic.color.action[color]

  return {
    color: palette.contrast.default,
    colorHover: palette.contrast.default,
    colorPressed: palette.contrast.default,
    colorDisabled: semantic.color.foreground.disabled,
    background: palette.background.default,
    backgroundHover: palette.background.hover,
    backgroundPressed: palette.background.pressed,
    backgroundDisabled: semantic.color.background.disabled,
    border: semantic.color.background.transparent,
    borderHover: semantic.color.background.transparent,
    borderPressed: semantic.color.background.transparent,
    borderDisabled: semantic.color.background.transparent,
  } as const
}

function secondary(color: ActionColor) {
  const palette = semantic.color.action[color]

  return {
    color: palette.foreground.default,
    colorHover: palette.foreground.default,
    colorPressed: palette.foreground.default,
    colorDisabled: semantic.color.foreground.disabled,
    background: semantic.color.background.transparent,
    backgroundHover: semantic.color.background.hover,
    backgroundPressed: semantic.color.background.pressed,
    backgroundDisabled: semantic.color.background.transparent,
    border: palette.border.default,
    borderHover: palette.border.hover,
    borderPressed: palette.border.pressed,
    borderDisabled: semantic.color.border.disabled,
  } as const
}

function tertiary(color: ActionColor) {
  const palette = semantic.color.action[color]

  return {
    color: palette.foreground.default,
    colorHover: palette.foreground.default,
    colorPressed: palette.foreground.default,
    colorDisabled: semantic.color.foreground.disabled,
    background: semantic.color.background.transparent,
    backgroundHover: semantic.color.background.hover,
    backgroundPressed: semantic.color.background.pressed,
    backgroundDisabled: semantic.color.background.transparent,
    border: semantic.color.background.transparent,
    borderHover: semantic.color.background.transparent,
    borderPressed: semantic.color.background.transparent,
    borderDisabled: semantic.color.background.transparent,
  } as const
}

export const [componentClass, component] = createTheme({
  avatar: {
    small: {
      size: semantic.sizing.avatar.small,
      font: semantic.typography.label.small,
    },
    medium: {
      size: semantic.sizing.avatar.medium,
      font: semantic.typography.label.medium,
    },
    large: {
      size: semantic.sizing.avatar.large,
      font: semantic.typography.label.large,
    },
    color: semantic.color.foreground.primary,
    background: semantic.color.background.secondary,
  },
  badge: {
    gap: semantic.spacing.inline.small,
    padding: {
      inline: semantic.spacing.inset.medium,
      block: primitive.spacing[1],
    },
    font: semantic.typography.label.small,
    neutral: {
      color: semantic.color.action.neutral.contrast.default,
      background: semantic.color.action.neutral.background.default,
    },
    accent: {
      color: semantic.color.action.accent.contrast.default,
      background: semantic.color.action.accent.background.default,
    },
    success: {
      color: semantic.color.action.success.contrast.default,
      background: semantic.color.action.success.background.default,
    },
    warning: {
      color: semantic.color.action.warning.contrast.default,
      background: semantic.color.action.warning.background.default,
    },
    error: {
      color: semantic.color.action.destructive.contrast.default,
      background: semantic.color.action.destructive.background.default,
    },
  },
  button: {
    small: {
      gap: semantic.spacing.inline.medium,
      minWidth: semantic.sizing.control.large,
      height: semantic.sizing.control.small,
      padding: semantic.spacing.inset.small,
      font: semantic.typography.label.small,
      icon: semantic.sizing.icon.small,
      radius: semantic.radius.control.small,
    },
    medium: {
      gap: semantic.spacing.inline.medium,
      minWidth: semantic.sizing.control.large,
      height: semantic.sizing.control.medium,
      padding: semantic.spacing.inset.small,
      font: semantic.typography.label.medium,
      icon: semantic.sizing.icon.medium,
      radius: semantic.radius.control.medium,
    },
    large: {
      gap: semantic.spacing.inline.medium,
      minWidth: semantic.sizing.control.large,
      height: semantic.sizing.control.large,
      padding: semantic.spacing.inset.medium,
      font: semantic.typography.label.large,
      icon: semantic.sizing.icon.large,
      radius: semantic.radius.control.large,
    },
    border: {
      width: semantic.border.control.width,
      style: semantic.border.control.style,
    },
    primary: {
      shadow: semantic.shadow.none,
      neutral: primary('neutral'),
      accent: primary('accent'),
      success: primary('success'),
      warning: primary('warning'),
      destructive: primary('destructive'),
    },
    secondary: {
      shadow: semantic.shadow.control,
      neutral: secondary('neutral'),
      accent: secondary('accent'),
      success: secondary('success'),
      warning: secondary('warning'),
      destructive: secondary('destructive'),
    },
    tertiary: {
      shadow: semantic.shadow.none,
      neutral: tertiary('neutral'),
      accent: tertiary('accent'),
      success: tertiary('success'),
      warning: tertiary('warning'),
      destructive: tertiary('destructive'),
    },
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  checkbox: {
    small: semantic.sizing.icon.small,
    medium: semantic.sizing.icon.medium,
    large: semantic.sizing.icon.large,
    target: semantic.sizing.target.small,
    background: semantic.color.background.transparent,
    foreground: {
      unchecked: semantic.color.foreground.tertiary,
      uncheckedHover: semantic.color.foreground.strong,
      uncheckedPressed: semantic.color.foreground.tertiary,
      checked: semantic.color.action.accent.background.default,
      checkedHover: semantic.color.action.accent.background.hover,
      checkedPressed: semantic.color.action.accent.background.pressed,
      disabled: semantic.color.foreground.disabled,
    },
    group: {
      gap: semantic.spacing.stack.medium,
    },
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  dialog: {
    size: {
      small: semantic.sizing.container.small,
      medium: semantic.sizing.container.medium,
      large: semantic.sizing.container.large,
    },
    gutter: semantic.spacing.section.medium,
    color: semantic.color.foreground.primary,
    background: semantic.color.background.elevated,
    radius: semantic.radius.overlay,
    shadow: semantic.shadow.modal,
    backdrop: {
      background: semantic.color.background.backdrop,
      filter: semantic.filter.backdrop.modal,
      motion: {
        enter: semantic.motion.transition.enter.fade,
      },
    },
    motion: {
      enter: semantic.motion.transition.enter.scale,
    },
  },
  divider: {
    width: semantic.border.divider.width,
    style: semantic.border.divider.style,
    color: semantic.color.border.primary,
  },
  icon: {
    small: semantic.sizing.icon.small,
    medium: semantic.sizing.icon.medium,
    large: semantic.sizing.icon.large,
    color: semantic.color.foreground.primary,
    colorSecondary: semantic.color.foreground.secondary,
    colorDisabled: semantic.color.foreground.disabled,
  },
  input: {
    small: {
      gap: semantic.spacing.inline.medium,
      height: semantic.sizing.control.small,
      padding: semantic.spacing.inset.small,
      font: semantic.typography.body.small,
      icon: semantic.sizing.icon.small,
      radius: semantic.radius.control.small,
    },
    medium: {
      gap: semantic.spacing.inline.medium,
      height: semantic.sizing.control.medium,
      padding: semantic.spacing.inset.small,
      font: semantic.typography.body.medium,
      icon: semantic.sizing.icon.medium,
      radius: semantic.radius.control.medium,
    },
    large: {
      gap: semantic.spacing.inline.medium,
      height: semantic.sizing.control.large,
      padding: semantic.spacing.inset.medium,
      font: semantic.typography.body.large,
      icon: semantic.sizing.icon.large,
      radius: semantic.radius.control.large,
    },
    border: {
      width: semantic.border.control.width,
      style: semantic.border.control.style,
    },
    placeholder: semantic.color.foreground.placeholder,
    before: semantic.color.foreground.secondary,
    after: semantic.color.foreground.secondary,
    primary: {
      color: semantic.color.foreground.primary,
      colorReadOnly: semantic.color.foreground.secondary,
      colorDisabled: semantic.color.foreground.disabled,
      background: semantic.color.background.primary,
      backgroundHover: semantic.color.background.primary,
      backgroundFocus: semantic.color.background.primary,
      backgroundReadOnly: semantic.color.background.secondary,
      backgroundDisabled: semantic.color.background.disabled,
      border: semantic.color.border.primary,
      borderHover: semantic.color.border.hover,
      borderFocus: semantic.color.border.selected,
      borderReadOnly: semantic.color.foreground.tertiary,
      borderError: semantic.color.feedback.error.foreground,
      borderDisabled: semantic.color.border.disabled,
    },
    secondary: {
      color: semantic.color.foreground.primary,
      colorReadOnly: semantic.color.foreground.secondary,
      colorDisabled: semantic.color.foreground.disabled,
      background: semantic.color.background.hover,
      backgroundHover: semantic.color.background.pressed,
      backgroundFocus: semantic.color.background.hover,
      backgroundReadOnly: semantic.color.background.secondary,
      backgroundDisabled: semantic.color.background.disabled,
      border: semantic.color.background.transparent,
      borderHover: semantic.color.background.transparent,
      borderFocus: semantic.color.border.selected,
      borderReadOnly: semantic.color.foreground.tertiary,
      borderError: semantic.color.feedback.error.foreground,
      borderDisabled: semantic.color.border.disabled,
    },
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  link: {
    color: semantic.color.foreground.link.default,
    colorHover: semantic.color.foreground.link.hover,
    colorPressed: semantic.color.foreground.link.pressed,
    colorVisited: semantic.color.foreground.link.visited,
    colorDisabled: semantic.color.foreground.disabled,
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  menu: {
    gap: semantic.spacing.inline.small,
    width: semantic.sizing.overlay.small,
    padding: semantic.spacing.inset.small,
    group: {
      font: semantic.typography.label.small,
      color: semantic.color.foreground.tertiary,
    },
    item: {
      gap: semantic.spacing.inline.small,
      minHeight: semantic.sizing.control.small,
      padding: semantic.spacing.inset.small,
      font: semantic.typography.body.medium,
      icon: semantic.sizing.icon.small,
      colorDisabled: semantic.color.foreground.disabled,
      background: semantic.color.background.transparent,
      backgroundHover: semantic.color.background.hover,
      backgroundPressed: semantic.color.background.pressed,
      backgroundDisabled: semantic.color.background.transparent,
      radius: semantic.radius.control.small,
      danger: semantic.color.action.destructive.foreground.default,
    },
  },
  popover: {
    offset: semantic.spacing.inline.medium,
    color: semantic.color.foreground.primary,
    background: semantic.color.background.elevated,
    border: {
      width: semantic.border.overlay.width,
      style: semantic.border.overlay.style,
      color: semantic.color.border.primary,
    },
    radius: semantic.radius.overlay,
    shadow: semantic.shadow.overlay,
    motion: {
      enter: semantic.motion.transition.enter.fade,
    },
  },
  skeleton: {
    color: semantic.color.background.tertiary,
    background: semantic.color.background.secondary,
    radius: semantic.radius.control.medium,
    transition: {
      duration: semantic.motion.duration.slower,
      easing: semantic.motion.easing.standard.default,
    },
  },
  slider: {
    track: {
      small: semantic.sizing.indicator.small,
      medium: semantic.sizing.indicator.medium,
      large: semantic.sizing.indicator.large,
      background: semantic.color.background.sunken,
      backgroundDisabled: semantic.color.background.disabled,
    },
    range: {
      background: semantic.color.action.accent.background.default,
      backgroundHover: semantic.color.action.accent.background.hover,
      backgroundDisabled: semantic.color.background.disabled,
    },
    thumb: {
      small: semantic.sizing.icon.small,
      medium: semantic.sizing.icon.medium,
      large: semantic.sizing.icon.large,
      background: semantic.color.foreground.secondary,
      backgroundDisabled: semantic.color.foreground.disabled,
      shadow: semantic.shadow.raised,
    },
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  spinner: {
    small: {
      size: semantic.sizing.icon.small,
      strokeWidth: primitive.border.width[2],
    },
    medium: {
      size: semantic.sizing.icon.medium,
      strokeWidth: primitive.border.width[2],
    },
    large: {
      size: semantic.sizing.icon.large,
      strokeWidth: primitive.border.width[2],
    },
    color: semantic.color.foreground.accent,
    animation: {
      duration: '2000ms',
      easing: semantic.motion.easing.linear,
    },
  },
  switch: {
    target: semantic.sizing.target.small,
    track: {
      small: {
        width: semantic.sizing.control.small,
        height: semantic.sizing.icon.small,
      },
      medium: {
        width: semantic.sizing.control.medium,
        height: semantic.sizing.icon.medium,
      },
      large: {
        width: semantic.sizing.control.large,
        height: semantic.sizing.icon.large,
      },
      background: semantic.color.background.sunken,
      backgroundChecked: semantic.color.action.accent.background.default,
      backgroundCheckedHover: semantic.color.action.accent.background.hover,
      backgroundDisabled: semantic.color.background.disabled,
    },
    thumb: {
      small: `calc(${semantic.sizing.icon.small} - ${semantic.spacing.inline.small})`,
      medium: `calc(${semantic.sizing.icon.medium} - ${semantic.spacing.inline.small})`,
      large: `calc(${semantic.sizing.icon.large} - ${semantic.spacing.inline.small})`,
      background: semantic.color.action.accent.contrast.default,
      backgroundChecked: semantic.color.action.accent.contrast.default,
      backgroundDisabled: semantic.color.foreground.disabled,
      shadow: semantic.shadow.control,
    },
    transition: semantic.motion.transition.enter.fade,
  },
  tab: {
    list: {
      gap: semantic.spacing.inline.small,
      border: {
        width: semantic.border.divider.width,
        style: semantic.border.divider.style,
        color: semantic.color.border.primary,
      },
    },
    item: {
      gap: semantic.spacing.inline.medium,
      height: semantic.sizing.control.medium,
      padding: semantic.spacing.inset.medium,
      font: semantic.typography.label.medium,
      icon: semantic.sizing.icon.small,
      color: semantic.color.foreground.secondary,
      colorHover: semantic.color.foreground.primary,
      colorDisabled: semantic.color.foreground.disabled,
      background: semantic.color.background.transparent,
      backgroundHover: semantic.color.background.hover,
      backgroundDisabled: semantic.color.background.transparent,
      radius: semantic.radius.control.medium,
      indicator: {
        width: semantic.focus.indicator.width,
        style: semantic.border.control.style,
        color: semantic.color.background.accent,
      },
    },
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  toast: {
    gap: semantic.spacing.inline.medium,
    maxWidth: semantic.sizing.overlay.large,
    padding: semantic.spacing.inset.medium,
    icon: semantic.sizing.icon.medium,
    info: {
      color: semantic.color.foreground.primary,
      background: semantic.color.background.elevated,
      border: semantic.color.feedback.info.border,
      accent: semantic.color.feedback.info.foreground,
    },
    success: {
      color: semantic.color.foreground.primary,
      background: semantic.color.background.elevated,
      border: semantic.color.feedback.success.border,
      accent: semantic.color.feedback.success.foreground,
    },
    warning: {
      color: semantic.color.foreground.primary,
      background: semantic.color.background.elevated,
      border: semantic.color.feedback.warning.border,
      accent: semantic.color.feedback.warning.foreground,
    },
    error: {
      color: semantic.color.foreground.primary,
      background: semantic.color.background.elevated,
      border: semantic.color.feedback.error.border,
      accent: semantic.color.feedback.error.foreground,
    },
    motion: {
      enter: semantic.motion.transition.enter.slide,
      exit: semantic.motion.transition.exit.slide,
    },
  },
  tooltip: {
    gap: semantic.spacing.inline.small,
    minHeight: semantic.sizing.control.medium,
    padding: {
      inline: semantic.spacing.inline.medium,
      block: `calc((${semantic.sizing.control.medium} - 1lh) / 2)`,
    },
    font: semantic.typography.body.medium,
    color: semantic.color.foreground.inverse,
    background: semantic.color.background.inverse,
    border: 'none',
    radius: semantic.radius.overlay,
    filter: `drop-shadow(${primitive.shadow[6]})`,
    arrow: {
      size: semantic.sizing.icon.small,
      radius: primitive.border.width[1],
    },
  },
})
