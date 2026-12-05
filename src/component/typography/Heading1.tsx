import clsx from 'clsx'
import { heading1Class } from './Typography.css'

export function Heading1(props: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={clsx(heading1Class, props.className)}
      role='heading'
      aria-level={1}
    />
  )
}
