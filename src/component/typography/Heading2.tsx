import clsx from 'clsx'
import { heading2Class } from './Typography.css'

export function Heading2(props: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={clsx(heading2Class, props.className)}
      role='heading'
      aria-level={2}
    />
  )
}
