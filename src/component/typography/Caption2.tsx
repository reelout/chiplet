import clsx from 'clsx'
import { caption2Class } from './Typography.css'

export function Caption2(props: React.ComponentProps<'div'>) {
  return <div {...props} className={clsx(caption2Class, props.className)} />
}
