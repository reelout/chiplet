# Changelog

## [0.17.0](https://github.com/reelout/chiplet/compare/v0.16.0...v0.17.0) (2027-01-02)

### ⚠ BREAKING CHANGES

- **hook/form:** Switch now forwards its ref to the native <input> instead of the root <div> and extends native input props.

### Code Refactoring

- **hook/form:** extract useSwitch from Switch ([20b07b1](https://github.com/reelout/chiplet/commit/20b07b1b75a3df54b926be3bcccaa667c251de5a))

## [0.16.0](https://github.com/reelout/chiplet/compare/v0.15.0...v0.16.0) (2027-01-02)

### ⚠ BREAKING CHANGES

- **hook/form:** useOption now returns { props, selected, disabled } with consumed form props omitted; SelectOptions/AutoCompleteOptions are renamed to UseSelectProps/UseAutoCompleteProps; Option renders value as data-value and honors an explicit role; Select/AutoComplete no longer forward icon and AutoComplete preserves after.

### Code Refactoring

- **hook/form:** align useOption and select hook conventions ([bde8b7c](https://github.com/reelout/chiplet/commit/bde8b7c73dc1c864f60499293938d8dfd43b7f72))

## [0.15.0](https://github.com/reelout/chiplet/compare/v0.14.0...v0.15.0) (2027-01-01)

### ⚠ BREAKING CHANGES

- **hook/form:** `useRadio` and `useCheckbox` now target native `<input>` elements, return a `{ props, checked, disabled }` object, adapt `onChange` to native change events, and omit `multiple` from their output.

### Code Refactoring

- **hook/form:** align useRadio and useCheckbox with native inputs ([3259186](https://github.com/reelout/chiplet/commit/3259186dbb6d5fcbf10482190dd8b870ce82ba20))

## [0.14.0](https://github.com/reelout/chiplet/compare/v0.13.0...v0.14.0) (2027-01-01)

### ⚠ BREAKING CHANGES

- **hook:** unify props types and menu item composition

### Code Refactoring

- **hook:** unify props types and menu item composition ([119aa27](https://github.com/reelout/chiplet/commit/119aa27b663a407dfe54a0fd14a9511f850bd7f5))

## [0.13.0](https://github.com/reelout/chiplet/compare/v0.12.0...v0.13.0) (2026-12-30)

### ⚠ BREAKING CHANGES

- **hook/accessibility:** the `focusSelector` export from `chiplet/theme` and the package root is now `focusVisibleSelector`; its value is unchanged, so consumers only need to update the import name.

### Code Refactoring

- **hook/accessibility:** rename virtual attribute constants and selectors ([178a18d](https://github.com/reelout/chiplet/commit/178a18d0d5155f0440aebf717ab01af56aaf9be0))

## [0.12.0](https://github.com/reelout/chiplet/compare/v0.11.0...v0.12.0) (2026-12-30)

### ⚠ BREAKING CHANGES

- **tsdown:** compiled modules no longer import CSS automatically;
  import `chiplet/style.css` once in your app entry.

### Build System

- **tsdown:** extract vanilla-extract styles into a single style.css ([5e9aab6](https://github.com/reelout/chiplet/commit/5e9aab683d1653c3a3c688a8dea4614b793e2172))

## [0.11.0](https://github.com/reelout/chiplet/compare/v0.10.0...v0.11.0) (2026-12-29)

### ⚠ BREAKING CHANGES

- **hook/button:** `useButton` and `UseButtonProps` are no longer exported
  from `chiplet/hook/accessibility`; import them from `chiplet/hook` or
  the package root. Runtime behavior is unchanged.

### Code Refactoring

- **hook/button:** move useButton into its own directory ([ed12b27](https://github.com/reelout/chiplet/commit/ed12b27a801cc821ff221ded2146cde4d07643b8))

## [0.10.0](https://github.com/reelout/chiplet/compare/v0.9.0...v0.10.0) (2026-12-29)

### ⚠ BREAKING CHANGES

- **component/button:** `Button` renders the native `disabled` attribute and no
  longer derives `aria-disabled` or `tabIndex="-1"` from `disabled`
  (a caller-supplied `aria-disabled` is still forwarded). `useButton`
  forwards the caller's click handlers unchanged instead of swapping in a
  `preventDefault` guard or dropping `onClickCapture`, and its input props
  no longer declare `tabIndex`, `onClick` or `onClickCapture` (they are
  forwarded only). `useButton.props` now includes `disabled`; `useLink` /
  `useInteractive` omit `disabled` from their return props. All three hook
  return props are named by the exported `UseButtonProps` /
  `UseLinkProps` / `UseInteractiveProps` aliases.

### Bug Fixes

- **component/button:** use the native disabled attribute ([a022db7](https://github.com/reelout/chiplet/commit/a022db73de0eaa8daf6a795c83901553260eded8))

## [0.9.0](https://github.com/reelout/chiplet/compare/v0.8.0...v0.9.0) (2026-12-28)

### ⚠ BREAKING CHANGES

- **component/button:** useInteractive/useActivate moved from hook/react to
  hook/accessibility, and theme no longer re-exports highlightName.

### Code Refactoring

- **component/button:** split headless behavior into hooks ([3083ed8](https://github.com/reelout/chiplet/commit/3083ed8f17f0adb639e6a38df84c6f9e55ecfea5))

## 0.8.0 (2026-12-27)

### Features

- add component library ([074e69f](https://github.com/reelout/chiplet/commit/074e69fac487cd725b1442167c60d1b823298fbd))
