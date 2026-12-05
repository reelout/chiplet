import clsx from 'clsx'
import { heading3Class } from './Typography.css'

export function Heading3(props: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={clsx(heading3Class, props.className)}
      role='heading'
      aria-level={3}
    />
  )
}
