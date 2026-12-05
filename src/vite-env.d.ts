/// <reference types="vite/client" />

declare module '*.svg' {
  export const ReactComponent: (
    props: React.ComponentProps<'svg'>
  ) => React.ReactSVGElement
}
