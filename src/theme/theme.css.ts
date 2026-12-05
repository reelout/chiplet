import clsx from 'clsx'
import { component, componentClass } from './component.css'
import { semantic, semanticClass } from './semantic.css'

type Contract<T> = T extends string ? string : { -readonly [K in keyof T]?: Contract<T[K]> }

export type Theme = Contract<typeof theme>

export const themeClass = clsx(semanticClass, componentClass)

export const theme = { ...semantic, ...component } as const
