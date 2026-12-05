import clsx from 'clsx'
import { body1Class } from './Typography.css'

export function Body1(props: React.ComponentProps<'div'>) {
  return <div {...props} className={clsx(body1Class, props.className)} />
}
