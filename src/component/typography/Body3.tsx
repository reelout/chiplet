import clsx from 'clsx'
import { body3Class } from './Typography.css'

export function Body3(props: React.ComponentProps<'div'>) {
  return <div {...props} className={clsx(body3Class, props.className)} />
}
