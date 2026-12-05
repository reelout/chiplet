<!-- prettier-ignore -->
<div align="center">

# Chiplet

**Accessible building blocks for consistent React interfaces.**

[![npm version](https://img.shields.io/npm/v/chiplet?style=flat-square)](https://www.npmjs.com/package/chiplet)
[![Codecov](https://img.shields.io/codecov/c/github/reelout/chiplet?token=ZVHpNrpzzC&style=flat-square)](https://app.codecov.io/github/reelout/chiplet)
![Node.js](https://img.shields.io/badge/Node.js-24.15%2B-3c873a?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat-square&logo=typescript&logoColor=white)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Features](#features) • [Installation](#installation) • [Usage](#usage) • [Integration](#integration) • [Documentation](#documentation) • [Contributing](#contributing)

</div>

Chiplet is an ESM library of React components, hooks, utilities, and theming tools. Use its accessible interaction patterns and shared design tokens to build consistent interfaces.

> [!NOTE]
> Chiplet is under active development (`v0.x`). Its public API may change between releases.

## Features

- **Accessible components** with interaction support such as keyboard navigation, focus handling, and dismissal where appropriate.
- **Theme tokens** exposed as CSS custom properties, with light and dark color-scheme support.
- **TypeScript declarations** included in the package.

## Installation

Chiplet requires **Node.js 24.15 or later** and **React 19**. It declares `react`, `react-dom`, and `@vanilla-extract/css` as peer dependencies.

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

`GlobalContainerStyle` applies Chiplet's design tokens and base styles to the element; its CSS custom properties are inherited by descendants. `ColorScheme` tells the browser that both light and dark color schemes are supported, allowing it to choose the appropriate native colors. You can also import these exports from `chiplet`.

## Integration

### Vitest

Chiplet's compiled output imports its CSS assets. Vitest externalizes `node_modules` dependencies by default, so Node loads Chiplet's output natively and fails on the CSS imports with `ERR_UNKNOWN_FILE_EXTENSION ".css"`. Inline Chiplet in your Vitest config instead:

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

### TypeScript

Chiplet's source uses `RegExp.escape` and `Error.isError`, which require `ES2025` and `ESNext.Error` in `lib`. TypeScript 6 enables `RegExp.escape` by default; add `ESNext.Error` explicitly — for example `"lib": ["ES2025", "ESNext.Error", "DOM"]`. `Error.isError` also needs a runtime that ships it (Node ≥ 24; not yet Baseline in browsers).

### SVG imports

Chiplet ships an ambient `declare module '*.svg'` declaration with a named `ReactComponent` export, so `import { ReactComponent } from './icon.svg'` typechecks out of the box. The declaration merges cleanly with `vite/client` (which provides the default string export) and with `vite-plugin-svgr/client` (which declares the disjoint `*.svg?react` pattern).

Do not declare your own `*.svg` module with a `ReactComponent` export. TypeScript rejects duplicate ambient declarations even when identical (`TS2451`), and a conflicting one also collides with `vite/client` (`TS2300`). Rely on Chiplet's declaration, or declare a disjoint pattern such as `*.svg?react`.

## Documentation

Visit the <https://chiplet.overview.vercel.app/> for interactive Storybook stories of the components, hooks, and utilities.

## Contributing

To set up the repository and contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). For development commands and engineering conventions, see [AGENTS.md](AGENTS.md).
