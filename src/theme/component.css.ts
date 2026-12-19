import { semantic } from './semantic.css'

type ActionColor = keyof typeof semantic.color.action

function primary(color: ActionColor) {
  const palette = semantic.color.action[color]

  return {
    border: semantic.color.background.transparent,
    borderHover: semantic.color.background.transparent,
    borderPressed: semantic.color.background.transparent,
    borderDisabled: semantic.color.background.transparent,
    background: palette.background.default,
    backgroundHover: palette.background.hover,
    backgroundPressed: palette.background.pressed,
    backgroundDisabled: semantic.color.background.disabled,
    color: palette.contrast.default,
    colorHover: palette.contrast.default,
    colorPressed: palette.contrast.default,
    colorDisabled: semantic.color.foreground.disabled,
    shadow: semantic.shadow.none,
  } as const
}

function secondary(color: ActionColor) {
  const palette = semantic.color.action[color]

  return {
    border: palette.border.default,
    borderHover: palette.border.hover,
    borderPressed: palette.border.pressed,
    borderDisabled: semantic.color.border.disabled,
    background: semantic.color.background.transparent,
    backgroundHover: semantic.color.background.hover,
    backgroundPressed: semantic.color.background.pressed,
    backgroundDisabled: semantic.color.background.transparent,
    color: palette.foreground.default,
    colorHover: palette.foreground.default,
    colorPressed: palette.foreground.default,
    colorDisabled: semantic.color.foreground.disabled,
    shadow: semantic.shadow.raised,
  } as const
}

function tertiary(color: ActionColor) {
  const palette = semantic.color.action[color]

  return {
    border: semantic.color.background.transparent,
    borderHover: semantic.color.background.transparent,
    borderPressed: semantic.color.background.transparent,
    borderDisabled: semantic.color.background.transparent,
    background: semantic.color.background.transparent,
    backgroundHover: semantic.color.background.hover,
    backgroundPressed: semantic.color.background.pressed,
    backgroundDisabled: semantic.color.background.transparent,
    color: palette.foreground.default,
    colorHover: palette.foreground.default,
    colorPressed: palette.foreground.default,
    colorDisabled: semantic.color.foreground.disabled,
    shadow: semantic.shadow.none,
  } as const
}

export const component = {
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
    radius: semantic.radius.full,
    background: semantic.color.background.secondary,
    color: semantic.color.foreground.primary,
  },
  badge: {
    padding: {
      inline: semantic.spacing.inset.medium,
      block: semantic.spacing.cluster.small,
    },
    gap: semantic.spacing.inline.small,
    radius: semantic.radius.full,
    font: semantic.typography.label.small,
    neutral: {
      background: semantic.color.action.neutral.background.default,
      color: semantic.color.action.neutral.contrast.default,
    },
    accent: {
      background: semantic.color.action.accent.background.default,
      color: semantic.color.action.accent.contrast.default,
    },
    success: {
      background: semantic.color.action.success.background.default,
      color: semantic.color.action.success.contrast.default,
    },
    warning: {
      background: semantic.color.action.warning.background.default,
      color: semantic.color.action.warning.contrast.default,
    },
    error: {
      background: semantic.color.action.destructive.background.default,
      color: semantic.color.action.destructive.contrast.default,
    },
  },
  button: {
    small: {
      minWidth: semantic.sizing.control.large,
      height: semantic.sizing.control.small,
      padding: semantic.spacing.inset.small,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.small,
      font: semantic.typography.label.small,
    },
    medium: {
      minWidth: semantic.sizing.control.large,
      height: semantic.sizing.control.medium,
      padding: semantic.spacing.inset.medium,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.medium,
      font: semantic.typography.label.medium,
    },
    large: {
      minWidth: semantic.sizing.control.large,
      height: semantic.sizing.control.large,
      padding: semantic.spacing.inset.large,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.large,
      font: semantic.typography.label.large,
    },
    radius: {
      default: semantic.radius.control,
      full: semantic.radius.full,
    },
    border: {
      width: semantic.border.control.width,
      style: semantic.border.control.style,
    },
    primary: {
      neutral: primary('neutral'),
      accent: primary('accent'),
      success: primary('success'),
      warning: primary('warning'),
      destructive: primary('destructive'),
    },
    secondary: {
      neutral: secondary('neutral'),
      accent: secondary('accent'),
      success: secondary('success'),
      warning: secondary('warning'),
      destructive: secondary('destructive'),
    },
    tertiary: {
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
    radius: semantic.radius.control,
    border: {
      width: semantic.border.control.width,
      style: semantic.border.control.style,
      color: semantic.color.foreground.tertiary,
      colorHover: semantic.color.foreground.strong,
      colorPressed: semantic.color.foreground.tertiary,
      colorChecked: semantic.color.action.accent.background.default,
      colorCheckedHover: semantic.color.action.accent.background.hover,
      colorCheckedPressed: semantic.color.action.accent.background.pressed,
    },
    background: semantic.color.background.transparent,
    backgroundHover: semantic.color.background.transparent,
    backgroundPressed: semantic.color.background.transparent,
    backgroundChecked: semantic.color.action.accent.background.default,
    backgroundCheckedHover: semantic.color.action.accent.background.hover,
    backgroundCheckedPressed: semantic.color.action.accent.background.pressed,
    backgroundDisabled: semantic.color.background.disabled,
    color: semantic.color.background.transparent,
    colorHover: semantic.color.background.transparent,
    colorPressed: semantic.color.background.transparent,
    colorChecked: semantic.color.action.accent.contrast.default,
    colorCheckedHover: semantic.color.action.accent.contrast.default,
    colorCheckedPressed: semantic.color.action.accent.contrast.default,
    colorDisabled: semantic.color.foreground.disabled,
    group: {
      gap: semantic.spacing.inline.small,
    },
    transition: {
      duration: semantic.motion.duration.fast,
      easing: semantic.motion.easing.standard.default,
    },
  },
  dialog: {
    small: {
      maxWidth: semantic.sizing.container.small,
    },
    medium: {
      maxWidth: semantic.sizing.container.medium,
    },
    large: {
      maxWidth: semantic.sizing.container.large,
    },
    gutter: semantic.spacing.section.medium,
    radius: semantic.radius.overlay,
    background: semantic.color.background.elevated,
    color: semantic.color.foreground.primary,
    shadow: semantic.shadow.modal,
    backdrop: {
      background: semantic.color.background.backdrop,
      filter: semantic.filter.backdrop.modal,
      motion: {
        enter: semantic.motion.transition.enter.fade,
        exit: semantic.motion.transition.exit.fade,
      },
    },
    motion: {
      enter: semantic.motion.transition.enter.scale,
      exit: semantic.motion.transition.exit.scale,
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
      height: semantic.sizing.control.small,
      padding: semantic.spacing.inset.small,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.small,
      font: semantic.typography.body.small,
    },
    medium: {
      height: semantic.sizing.control.medium,
      padding: semantic.spacing.inset.medium,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.medium,
      font: semantic.typography.body.medium,
    },
    large: {
      height: semantic.sizing.control.large,
      padding: semantic.spacing.inset.large,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.large,
      font: semantic.typography.body.large,
    },
    radius: semantic.radius.control,
    border: {
      width: semantic.border.control.width,
      style: semantic.border.control.style,
    },
    placeholder: semantic.color.foreground.placeholder,
    before: semantic.color.foreground.secondary,
    after: semantic.color.foreground.secondary,
    primary: {
      border: semantic.color.border.primary,
      borderHover: semantic.color.border.hover,
      borderFocus: semantic.color.border.selected,
      borderReadOnly: semantic.color.border.primary,
      borderError: semantic.color.feedback.error.border,
      borderDisabled: semantic.color.border.disabled,
      background: semantic.color.background.primary,
      backgroundHover: semantic.color.background.primary,
      backgroundFocus: semantic.color.background.primary,
      backgroundReadOnly: semantic.color.background.secondary,
      backgroundDisabled: semantic.color.background.disabled,
      color: semantic.color.foreground.primary,
      colorReadOnly: semantic.color.foreground.secondary,
      colorDisabled: semantic.color.foreground.disabled,
    },
    secondary: {
      border: semantic.color.background.transparent,
      borderHover: semantic.color.background.transparent,
      borderFocus: semantic.color.border.selected,
      borderReadOnly: semantic.color.background.transparent,
      borderError: semantic.color.feedback.error.border,
      borderDisabled: semantic.color.background.transparent,
      background: semantic.color.background.hover,
      backgroundHover: semantic.color.background.pressed,
      backgroundFocus: semantic.color.background.hover,
      backgroundReadOnly: semantic.color.background.secondary,
      backgroundDisabled: semantic.color.background.disabled,
      color: semantic.color.foreground.primary,
      colorReadOnly: semantic.color.foreground.secondary,
      colorDisabled: semantic.color.foreground.disabled,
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
    minWidth: semantic.sizing.overlay.small,
    padding: semantic.spacing.inset.small,
    gap: semantic.spacing.inline.small,
    group: {
      padding: {
        inline: semantic.spacing.inset.medium,
        block: semantic.spacing.cluster.small,
      },
      gap: semantic.spacing.inline.small,
      font: semantic.typography.label.small,
      color: semantic.color.foreground.tertiary,
    },
    item: {
      padding: {
        inline: semantic.spacing.inset.medium,
        block: semantic.spacing.cluster.small,
      },
      gap: semantic.spacing.inline.small,
      icon: semantic.sizing.icon.small,
      radius: semantic.radius.control,
      font: semantic.typography.body.medium,
      background: semantic.color.background.transparent,
      backgroundHover: semantic.color.background.hover,
      backgroundPressed: semantic.color.background.pressed,
      backgroundSelected: semantic.color.background.selected,
      backgroundDisabled: semantic.color.background.transparent,
      color: semantic.color.foreground.primary,
      colorSelected: semantic.color.foreground.selected,
      colorDisabled: semantic.color.foreground.disabled,
    },
  },
  popover: {
    offset: semantic.spacing.inline.medium,
    radius: semantic.radius.overlay,
    border: {
      width: semantic.border.overlay.width,
      style: semantic.border.overlay.style,
      color: semantic.color.border.primary,
    },
    background: semantic.color.background.elevated,
    color: semantic.color.foreground.primary,
    shadow: semantic.shadow.overlay,
    motion: {
      enter: semantic.motion.transition.enter.fade,
      exit: semantic.motion.transition.exit.fade,
    },
  },
  radio: {
    group: {
      gap: semantic.spacing.inline.small,
    },
  },
  skeleton: {
    radius: {
      default: semantic.radius.control,
      full: semantic.radius.full,
    },
    background: semantic.color.background.secondary,
    color: semantic.color.background.tertiary,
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
      radius: semantic.radius.full,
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
      radius: semantic.radius.full,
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
      strokeWidth: '0.125rem',
    },
    medium: {
      size: semantic.sizing.icon.medium,
      strokeWidth: '0.125rem',
    },
    large: {
      size: semantic.sizing.icon.large,
      strokeWidth: '0.125rem',
    },
    color: semantic.color.background.accent,
    animation: {
      duration: '2000ms',
      easing: semantic.motion.easing.linear,
    },
  },
  switch: {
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
      padding: `calc(${semantic.spacing.inline.small} / 2)`,
      radius: semantic.radius.full,
      background: semantic.color.background.sunken,
      backgroundHover: semantic.color.background.sunken,
      backgroundChecked: semantic.color.action.accent.background.default,
      backgroundCheckedHover: semantic.color.action.accent.background.hover,
      backgroundDisabled: semantic.color.background.disabled,
    },
    thumb: {
      small: `calc(${semantic.sizing.icon.small} - ${semantic.spacing.inline.small})`,
      medium: `calc(${semantic.sizing.icon.medium} - ${semantic.spacing.inline.small})`,
      large: `calc(${semantic.sizing.icon.large} - ${semantic.spacing.inline.small})`,
      radius: semantic.radius.full,
      background: semantic.color.action.accent.contrast.default,
      backgroundChecked: semantic.color.action.accent.contrast.default,
      backgroundDisabled: semantic.color.foreground.disabled,
      shadow: semantic.shadow.raised,
    },
    transition: {
      duration: semantic.motion.duration.normal,
      easing: semantic.motion.easing.standard.enter,
    },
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
      height: semantic.sizing.control.medium,
      padding: semantic.spacing.inset.medium,
      gap: semantic.spacing.inline.medium,
      icon: semantic.sizing.icon.small,
      radius: semantic.radius.control,
      font: semantic.typography.label.medium,
      background: semantic.color.background.transparent,
      backgroundHover: semantic.color.background.hover,
      backgroundSelected: semantic.color.background.selected,
      backgroundDisabled: semantic.color.background.transparent,
      color: semantic.color.foreground.secondary,
      colorHover: semantic.color.foreground.primary,
      colorSelected: semantic.color.foreground.selected,
      colorDisabled: semantic.color.foreground.disabled,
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
    maxWidth: semantic.sizing.overlay.large,
    padding: semantic.spacing.inset.medium,
    gap: semantic.spacing.inline.medium,
    icon: semantic.sizing.icon.medium,
    info: {
      border: semantic.color.feedback.info.border,
      background: semantic.color.background.elevated,
      color: semantic.color.foreground.primary,
      accent: semantic.color.feedback.info.foreground,
    },
    success: {
      border: semantic.color.feedback.success.border,
      background: semantic.color.background.elevated,
      color: semantic.color.foreground.primary,
      accent: semantic.color.feedback.success.foreground,
    },
    warning: {
      border: semantic.color.feedback.warning.border,
      background: semantic.color.background.elevated,
      color: semantic.color.foreground.primary,
      accent: semantic.color.feedback.warning.foreground,
    },
    error: {
      border: semantic.color.feedback.error.border,
      background: semantic.color.background.elevated,
      color: semantic.color.foreground.primary,
      accent: semantic.color.feedback.error.foreground,
    },
    motion: {
      enter: semantic.motion.transition.enter.slide,
      exit: semantic.motion.transition.exit.slide,
    },
  },
  tooltip: {
    minHeight: semantic.sizing.control.medium,
    offset: semantic.spacing.inline.small,
    padding: {
      inline: semantic.spacing.inline.medium,
      block: `calc((${semantic.sizing.control.medium} - 1lh) / 2)`,
    },
    gap: semantic.spacing.inline.small,
    radius: semantic.radius.overlay,
    font: semantic.typography.body.medium,
    background: semantic.color.background.inverse,
    color: semantic.color.foreground.inverse,
    filter: `drop-shadow(${semantic.shadow.drop})`,
    arrow: {
      size: semantic.sizing.icon.small,
      radius: '0.0625rem',
    },
    motion: {
      enter: semantic.motion.transition.enter.fade,
      exit: semantic.motion.transition.exit.fade,
      delay: semantic.motion.delay.medium,
    },
  },
} as const
