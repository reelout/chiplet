import { LinkButton, type LinkButtonProps } from '#component/button/LinkButton'
import { preview } from '../../support/preview'
import { Base } from './style.css'

const meta = preview.meta({
  title: 'component/button/LinkButton',
  component: LinkButton,
  parameters: { layout: 'fullscreen' },
  args: {
    color: 'primary',
    variant: 'secondary',
    size: 'medium',
    shape: 'rounded',
    block: false,
    disabled: false,
  } satisfies LinkButtonProps,
})

export const Playground = meta.story({
  args: {
    href: 'https://example.com/',
    target: '_blank',
  } satisfies LinkButtonProps,
  render: (props) => (
    <div className={Base}>
      <LinkButton {...props}>Open in new tab</LinkButton>
    </div>
  ),
})
