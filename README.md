<!-- prettier-ignore -->
<div align="center">

# Chiplet

**Accessible building blocks for consistent React interfaces.**

[![npm version](https://img.shields.io/npm/v/chiplet?style=flat-square)](https://www.npmjs.com/package/chiplet)
[![Codecov](https://img.shields.io/codecov/c/github/reelout/chiplet?token=OrD47DFjKC&style=flat-square)](https://app.codecov.io/github/reelout/chiplet)
![Node.js](https://img.shields.io/badge/Node.js-24.15%2B-3c873a?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat-square&logo=typescript&logoColor=white)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

</div>

Chiplet is an ESM-only React 19 library of accessible components, hooks, utilities, and theming tools. Interactive components handle keyboard and focus behavior, tokens ship as CSS custom properties with light and dark support, and TypeScript declarations are included.

> [!NOTE]
> Chiplet is under active development (`v0.x`). The public API may change between releases.

## Installation

```sh
npm install chiplet
```

Chiplet requires Node.js 24.15+ and React 19.

## Usage

Apply `themeClass` and `rootClass` to the element that wraps your app. `themeClass` defines the token custom properties. `rootClass` adds the page base styles—margin and padding reset, typography, foreground color, canvas background color—and sets `color-scheme: light dark`.

```jsx
import { Button } from 'chiplet/component'
import { rootClass, themeClass } from 'chiplet/theme'

export const App = () => (
  <div className={`${themeClass} ${rootClass}`}>
    <Button color='primary'>Get started</Button>
  </div>
)
```

For a full-page app, apply both to `<body>` so they cover the viewport.

### Hit targets

Checkbox, radio, and switch hit targets extend beyond the visible control. Checkbox and radio groups reserve that space with a 20px gap; standalone controls need 24px of clearance from other interactive elements.

## Theming

Prefer semantic tokens (`color.foreground.primary`). Component tokens (`button.primary.accent.background`) are an escape hatch for changing a single component. `theme` exposes a CSS variable reference for every token; use those references as override keys.

An override class must be on the same element as `themeClass`. The component tokens declared there reference the semantic variables, so they resolve to the override. On an ancestor, the defaults that `themeClass` re-declares shadow it.

With `@vanilla-extract/css`, define the override as a class:

```ts
import { style } from '@vanilla-extract/css'
import { theme } from 'chiplet/theme'

export const customTheme = style({
  vars: {
    [theme.color.action.accent.background.default]: 'oklch(0.55 0.2 264.82)',
  },
})
```

For runtime overrides, `ThemeProvider` applies a partial `Theme` to a subtree:

```tsx
import { Button } from 'chiplet/component'
import { ThemeProvider } from 'chiplet/theme'

export const Promo = () => (
  <ThemeProvider
    theme={{
      color: {
        action: {
          accent: { background: { default: 'oklch(0.55 0.2 264.82)' } },
        },
      },
    }}
  >
    <Button color='primary'>Get started</Button>
  </ThemeProvider>
)
```

`ThemeProvider` renders a token-scoped `div` and writes overrides as inline custom properties. Those properties inherit to descendants, merge across nested providers, and are reapplied to portaled overlays.

- It applies `themeClass` but not `rootClass`, so the page base styles must stay at the app root.
- Because `themeClass` re-declares token defaults on the wrapper, class overrides on ancestors do not reach inside.
- The wrapper is a `div`, so avoid placing it inside `p`, `table`, or `select`.
- `colorScheme` inherits from parent providers and defaults to `auto`.

If you use `themeClass` without `rootClass`, add `lightDarkColorSchemeClass` so `light-dark()` follows the user's preference. To force a scheme, use `lightColorSchemeClass` or `darkColorSchemeClass` instead.

## Testing with Vitest

Chiplet's compiled output imports CSS files, which Node cannot load when Vitest externalizes dependencies. Inline `chiplet` so Vitest can process its CSS:

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    server: {
      deps: {
        inline: ['chiplet'],
      },
    },
  },
})
```

## Documentation

Explore interactive examples in [Storybook](https://chiplet.overview.vercel.app/). See [CONTRIBUTING.md](CONTRIBUTING.md) for setup instructions and [AGENTS.md](AGENTS.md) for development conventions.
