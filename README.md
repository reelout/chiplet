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

Chiplet is an ESM-only React 19 library of accessible components, hooks, utilities, and theming tools. It includes TypeScript declarations and CSS custom property tokens with light and dark support.

> [!NOTE]
> Chiplet is under active development (`v0.x`). The public API may change between releases.

## Installation

```sh
npm install chiplet
```

Requires Node.js 24.15+ and React 19.

## Usage

Import the stylesheet once in your app entry, then apply `themeClass` (design tokens) and `rootClass` (page styles and `color-scheme: light dark`) to your app wrapper:

```jsx
import 'chiplet/style.css'
import { Button } from 'chiplet/component'
import { rootClass, themeClass } from 'chiplet/theme'

export const App = () => (
  <div className={`${themeClass} ${rootClass}`}>
    <Button color='primary'>Get started</Button>
  </div>
)
```

For a full-page app, apply both classes to `<body>` so they cover the viewport. If you use `themeClass` without `rootClass`, add `lightDarkColorSchemeClass` so `light-dark()` follows the user's preference; use `lightColorSchemeClass` or `darkColorSchemeClass` to force a scheme.

## Theming

Prefer semantic tokens (`color.foreground.primary`); component tokens (`button.primary.accent.background`) are escape hatches. `theme` exposes a CSS variable reference for each token.

`ThemeProvider` applies a partial `Theme` to a subtree:

```tsx
import { Button } from 'chiplet/component'
import { ThemeProvider } from 'chiplet/theme'

export const Promo = () => (
  <ThemeProvider theme={{ color: { background: { canvas: 'oklch(0.98 0 0)' } } }}>
    <Button color='primary'>Get started</Button>
  </ThemeProvider>
)
```

It renders a token-scoped `div` (avoid `p`, `table`, and `select`), applies `themeClass` but not `rootClass` so page base styles stay at the app root, and inherits overrides to descendants and portaled overlays.

## Documentation

[Storybook](https://chiplet.overview.vercel.app/) · [CONTRIBUTING.md](CONTRIBUTING.md) · [AGENTS.md](AGENTS.md)
