import clsx from 'clsx'
import type { JSX } from 'react'
import {
  menuItemAfterClass,
  menuItemBeforeClass,
  menuItemContentClass,
  menuItemRecipe,
} from './Menu.css'

export interface MenuItemProps extends Omit<React.ComponentProps<'li'>, 'slot'> {
  danger?: boolean | undefined
  disabled?: boolean | undefined
  before?: JSX.Element | undefined
  after?: JSX.Element | undefined
  slot?: {
    root?: React.ComponentProps<'li'> | undefined
    before?: React.ComponentProps<'div'> | undefined
    content?: React.ComponentProps<'div'> | undefined
    after?: React.ComponentProps<'div'> | undefined
  }
}

export function renderMenuItem(props: MenuItemProps) {
  const { danger, disabled, before, after, slot, ...attrs } = props

  return (
    <li
      {...slot?.root}
      {...attrs}
      className={clsx(menuItemRecipe({ danger }), slot?.root?.className, attrs.className)}
    >
      <div {...slot?.before} className={clsx(menuItemBeforeClass, slot?.before?.className)}>
        {before}
      </div>
      <div {...slot?.content} className={clsx(menuItemContentClass, slot?.content?.className)}>
        {attrs.children}
      </div>
      <div {...slot?.after} className={clsx(menuItemAfterClass, slot?.after?.className)}>
        {after}
      </div>
    </li>
  )
}
