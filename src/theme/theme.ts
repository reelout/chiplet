import clsx from 'clsx'
import { component } from './component.css'
import { primitiveClass } from './primitive.css'
import { semantic, semanticClass } from './semantic.css'

type Widen<T> = T extends string | number
  ? string | number
  : { -readonly [K in keyof T]: Widen<T[K]> }

export type Theme = Widen<typeof theme>

export const themeClass = clsx(primitiveClass, semanticClass)

export const theme = { ...semantic, ...component } as const
