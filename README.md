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

[Features](#features) • [Installation](#installation) • [Usage](#usage) • [Integration](#integration) • [Documentation](#documentation) • [Contributing](#contributing)

</div>

Chiplet is an ESM-only library of React components, hooks, utilities, and theming tools. Its accessible interaction patterns and shared design tokens help you build consistent interfaces.

> [!NOTE]
> Chiplet is under active development (`v0.x`). The public API may change between releases.

## Features

- **Accessible components** with keyboard navigation, focus handling, and dismissal where appropriate.
- **Theme tokens** exposed as CSS custom properties, with support for light and dark color schemes.
- **TypeScript declarations** included in the package.

## Installation

```sh
pnpm add chiplet
# or
npm install chiplet
# or
yarn add chiplet
```

## Usage

Import from the `chiplet/component` and `chiplet/theme` entry points:

```jsx
import { Button } from 'chiplet/component'
import { ColorScheme, GlobalContainerStyle } from 'chiplet/theme'

function App() {
  return (
    <>
      <ColorScheme mode='light dark' />
      <main className={GlobalContainerStyle}>
        <Button color='primary'>Get started</Button>
      </main>
    </>
  )
}
```

`GlobalContainerStyle` applies Chiplet's design tokens and base styles to the element, and its CSS custom properties are inherited by descendants. `ColorScheme` declares that both light and dark color schemes are supported, letting the browser choose appropriate native colors. Both exports are also available from `chiplet`.

## Theming

`chiplet/theme` exposes the merged `theme` object and `themeClass`. Apply `themeClass` to a container (or use `GlobalContainerStyle`) so descendants inherit the semantic and component CSS custom properties. `GlobalContainerStyle` also opts into `light-dark()`; if you use `themeClass` directly, add `LightDarkColorScheme` (or another color-scheme class).

Semantic tokens are the recommended shared override surface; component tokens are available as an escape hatch. The merged `theme` object gives you their CSS variable names, so you can override them with vanilla-extract. Apply `themeClass` and the override class to the same element, for example `<div className={clsx(themeClass, customTheme)} />`, so component token defaults are recomputed from the overridden semantic values:

```ts
import { style } from '@vanilla-extract/css'
import { theme } from 'chiplet/theme'

export const customTheme = style({
  vars: {
    [theme.color.action.accent.background.default]: 'oklch(0.55 0.2 264.82)',
  },
})
```

`ThemeProvider` accepts a partial `theme` object typed as `PartialTheme`:

```tsx
import { Button } from 'chiplet/component'
import { GlobalContainerStyle, ThemeProvider } from 'chiplet/theme'

export function App() {
  return (
    <main className={GlobalContainerStyle}>
      <ThemeProvider
        theme={{
          color: {
            action: {
              accent: {
                background: {
                  default: 'oklch(0.55 0.2 264.82)',
                  hover: 'oklch(0.6 0.2 264.82)',
                  pressed: 'oklch(0.5 0.2 264.82)',
                },
              },
            },
          },
        }}
      >
        <Button color='primary'>Get started</Button>
      </ThemeProvider>
    </main>
  )
}
```

`ThemeProvider` renders a `div` with `display: contents` that establishes a new token scope and applies the global container styles (base font, color, and color scheme; its background and padding only paint if you override `display`); `display` can be overridden through `style`. When a `theme` is supplied, its overrides are applied as CSS custom properties on that wrapper; they inherit through the subtree, merge across nested providers, and are re-applied to portaled content. Because the provider re-declares the token defaults, overrides applied through an ancestor `themeClass` or custom class do not cross into its subtree; pass those overrides through the `theme` prop instead. Only overrides passed through `theme` are re-applied to portals; `className` and `style` apply to the local wrapper. `colorScheme` inherits from a parent provider; without one it defaults to `auto` (`light-dark`). Because it renders a `div`, avoid placing the provider inside `table`, `select`, or `p` content models. `PartialTheme` mirrors the merged `theme`, so semantic and component tokens are both accepted. Component tokens are their own CSS variables: overriding one affects only that component token, while semantic overrides flow into component defaults because the wrapper also carries the component scope. The generic `defineTheme` utility is not a bridge to the scoped theme variables. Avatar, badge, skeleton, slider, tab, and toast token groups are reserved until those components exist; icon and link are consumer-facing token groups.

Checkbox, radio, and switch hit targets extend beyond the visual control. Checkbox/radio groups reserve that space with their 20px group gap; standalone controls should keep at least 24px from adjacent interactive elements.

The old `palette`, `typography`, `token`, `tokenClass`, and flat `theme.*` token exports have been replaced by a single merged `theme` object. The color helper functions (`contrastColor`, `mix`, etc.) remain exported. `Dialog` accepts `auto`, `small`, `medium`, `large`, and `stretch` sizes.

## Integration

### Vitest

Chiplet's compiled output imports CSS assets. Vitest externalizes `node_modules` dependencies by default, so Node loads Chiplet's output natively and fails on the CSS imports with `ERR_UNKNOWN_FILE_EXTENSION ".css"`. Inline Chiplet in your Vitest config:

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

Visit <https://chiplet.overview.vercel.app/> for interactive Storybook stories of the components, hooks, and utilities.

## Contributing

To set up the repository and contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). For development commands and engineering conventions, see [AGENTS.md](AGENTS.md).
