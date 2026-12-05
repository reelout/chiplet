import clsx from 'clsx'
import { caption1Class } from './Typography.css'

export function Caption1(props: React.ComponentProps<'div'>) {
  return <div {...props} className={clsx(caption1Class, props.className)} />
}
