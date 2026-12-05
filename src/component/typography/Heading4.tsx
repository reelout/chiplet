import clsx from 'clsx'
import { heading4Class } from './Typography.css'

export function Heading4(props: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={clsx(heading4Class, props.className)}
      role='heading'
      aria-level={4}
    />
  )
}
