import clsx from 'clsx'
import { menuSeparatorClass } from '../menu/Menu.css'

export interface SeparatorProps extends React.ComponentProps<'li'> {}

export function Separator(props: SeparatorProps) {
  return <li {...props} className={clsx(menuSeparatorClass, props.className)} role='separator' />
}
