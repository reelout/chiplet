import clsx from 'clsx'
import { useLink } from '../../hook/accessibility/useLink'
import type { ButtonColor, ButtonShape, ButtonSize, ButtonVariant } from './Button'
import { buttonRecipe, linkButtonClass } from './Button.css'

export interface LinkButtonProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>, React.RefAttributes<HTMLAnchorElement> {
  color?: ButtonColor | undefined
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  shape?: ButtonShape | undefined
  block?: boolean | undefined
  disabled?: boolean | undefined
}

export function LinkButton(props: LinkButtonProps) {
  const link = useLink(props)

  const {
    color = 'primary',
    variant = 'secondary',
    size = 'medium',
    shape = 'rounded',
    block = false,
    ...attrs
  } = link.props

  return (
    <a
      {...attrs}
      className={clsx(
        buttonRecipe({ color, variant, size, shape, block }),
        linkButtonClass,
        attrs.className
      )}
    >
      {attrs.children}
    </a>
  )
}
