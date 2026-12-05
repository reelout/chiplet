import { generateIdentifier, globalStyle, style } from '@vanilla-extract/css'
import { font } from './font'
import { focusRing } from './rule'
import { semanticClass } from './semantic.css'
import { theme } from './theme.css'

function createId<P extends string>(prefix: P) {
  return (prefix + generateIdentifier({ debugId: '', debugFileName: false })) as `${P}${string}`
}

export const highlightName = createId('highlight-')

export const VirtualFocus = createId('data-focus-visible-')

export const VirtualFocusSelector = `[${VirtualFocus}="true"]` as const

export const VirtualActive = createId('data-active-')

export const VirtualActiveSelector = `[${VirtualActive}="true"]` as const

export const VirtualDisabled = 'aria-disabled'

export const VirtualDisabledSelector = '[aria-disabled="true"]'

export const focusSelector = `:where(:focus-visible, ${VirtualFocusSelector})`

export const activeSelector = `:is(:active, ${VirtualActiveSelector})`

export const disabledSelector = `:is(:disabled, ${VirtualDisabledSelector})`

export const stretch: string[] = ['-webkit-fill-available', 'stretch']

export const rootClass = style({
  padding: '0',
  margin: '0',
  font: font(theme.typography.body.medium),
  WebkitFontSmoothing: 'antialiased',
  color: theme.color.foreground.primary,
  // Enables 'light-dark()' in the theme tokens; it resolves only with an
  // explicit 'color-scheme'.
  // https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark
  colorScheme: 'light dark',
  background: theme.color.background.canvas,
})

// Interaction rules belong to the token scope rather than the page base styles,
// so portaled content keeps them without re-applying 'rootClass'. Anchoring on
// the single 'semanticClass' (part of 'themeClass') keeps the (0, 1, 0)
// specificity that component-level outline overrides rely on.
// Chrome 134+ and WebKit inherit highlight styles from ancestor `::selection`,
// but Firefox does not. Keep the root and descendant selectors until it does.
// https://developer.chrome.com/blog/selection-styling
globalStyle(`${semanticClass}::selection, ${semanticClass} ::selection`, {
  color: 'inherit',
  background: theme.color.selection.background,
})

globalStyle(`${semanticClass} ${focusSelector}`, focusRing())

export const lightColorSchemeClass = style({
  colorScheme: 'light',
})

export const darkColorSchemeClass = style({
  colorScheme: 'dark',
})

// Standalone 'light dark' opt-in for containers that do not carry
// 'rootClass'.
export const lightDarkColorSchemeClass = style({
  colorScheme: 'light dark',
})

export const darkLightColorSchemeClass = style({
  colorScheme: 'dark light',
})
