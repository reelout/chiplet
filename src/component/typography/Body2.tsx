import clsx from 'clsx'
import { body2Class } from './Typography.css'

export function Body2(props: React.ComponentProps<'div'>) {
  return <div {...props} className={clsx(body2Class, props.className)} />
}
