import { IconButton, type IconButtonProps } from '#component/button/IconButton'
import { Dismiss24Regular } from '#component/icon'
import { Tooltip } from '#component/popover/Tooltip'
import { expect } from 'storybook/test'
import { preview } from '../../support/preview'
import { Base, Grid } from './style.css'

const meta = preview.meta({
  title: 'component/button/IconButton',
  component: IconButton,
  parameters: { layout: 'fullscreen' },
  args: {
    color: 'default',
    variant: 'tertiary',
    size: 'medium',
    shape: 'rounded',
  } satisfies IconButtonProps,
})

export const Playground = meta.story({
  args: {
    disabled: false,
  } satisfies IconButtonProps,
  render: (props) => (
    <div className={Base}>
      <IconButton {...props}>
        <Dismiss24Regular aria-label='Close' />
      </IconButton>
    </div>
  ),
  play: async ({ args, canvas, userEvent, step }) => {
    expect(canvas.getByRole('button')).toHaveStyle({
      inlineSize: '32px',
      blockSize: '32px',
    })
  },
})

export const Shape = meta.story({
  parameters: { controls: { exclude: ['color', 'variant', 'shape'] } },
  render: (props) => (
    <div className={Grid}>
      <Tooltip render='shape=rounded color=default variant=primary'>
        <IconButton {...props} color='default' variant='primary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=default variant=secondary'>
        <IconButton {...props} color='default' variant='secondary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=default variant=tertiary'>
        <IconButton {...props} color='default' variant='tertiary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=rounded color=primary variant=primary'>
        <IconButton {...props} color='primary' variant='primary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=primary variant=secondary'>
        <IconButton {...props} color='primary' variant='secondary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=primary variant=tertiary'>
        <IconButton {...props} color='primary' variant='tertiary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=rounded color=success variant=primary'>
        <IconButton {...props} color='success' variant='primary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=success variant=secondary'>
        <IconButton {...props} color='success' variant='secondary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=success variant=tertiary'>
        <IconButton {...props} color='success' variant='tertiary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=rounded color=warning variant=primary'>
        <IconButton {...props} color='warning' variant='primary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=warning variant=secondary'>
        <IconButton {...props} color='warning' variant='secondary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=warning variant=tertiary'>
        <IconButton {...props} color='warning' variant='tertiary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=rounded color=danger variant=primary'>
        <IconButton {...props} color='danger' variant='primary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=danger variant=secondary'>
        <IconButton {...props} color='danger' variant='secondary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=rounded color=danger variant=tertiary'>
        <IconButton {...props} color='danger' variant='tertiary' shape='rounded'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=circular color=default variant=primary'>
        <IconButton {...props} color='default' variant='primary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=default variant=secondary'>
        <IconButton {...props} color='default' variant='secondary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=default variant=tertiary'>
        <IconButton {...props} color='default' variant='tertiary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=circular color=primary variant=primary'>
        <IconButton {...props} color='primary' variant='primary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=primary variant=secondary'>
        <IconButton {...props} color='primary' variant='secondary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=primary variant=tertiary'>
        <IconButton {...props} color='primary' variant='tertiary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=circular color=success variant=primary'>
        <IconButton {...props} color='success' variant='primary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=success variant=secondary'>
        <IconButton {...props} color='success' variant='secondary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=success variant=tertiary'>
        <IconButton {...props} color='success' variant='tertiary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=circular color=warning variant=primary'>
        <IconButton {...props} color='warning' variant='primary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=warning variant=secondary'>
        <IconButton {...props} color='warning' variant='secondary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=warning variant=tertiary'>
        <IconButton {...props} color='warning' variant='tertiary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='shape=circular color=danger variant=primary'>
        <IconButton {...props} color='danger' variant='primary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=danger variant=secondary'>
        <IconButton {...props} color='danger' variant='secondary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='shape=circular color=danger variant=tertiary'>
        <IconButton {...props} color='danger' variant='tertiary' shape='circular'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
    </div>
  ),
})

export const Variant = meta.story({
  parameters: { controls: { exclude: ['color', 'variant'] } },
  render: (props) => (
    <div className={Grid}>
      <Tooltip render='color=default variant=primary'>
        <IconButton {...props} color='default' variant='primary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=default variant=secondary'>
        <IconButton {...props} color='default' variant='secondary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=default variant=tertiary'>
        <IconButton {...props} color='default' variant='tertiary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='color=primary variant=primary'>
        <IconButton {...props} color='primary' variant='primary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=primary variant=secondary'>
        <IconButton {...props} color='primary' variant='secondary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=primary variant=tertiary'>
        <IconButton {...props} color='primary' variant='tertiary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='color=success variant=primary'>
        <IconButton {...props} color='success' variant='primary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=success variant=secondary'>
        <IconButton {...props} color='success' variant='secondary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=success variant=tertiary'>
        <IconButton {...props} color='success' variant='tertiary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='color=warning variant=primary'>
        <IconButton {...props} color='warning' variant='primary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=warning variant=secondary'>
        <IconButton {...props} color='warning' variant='secondary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=warning variant=tertiary'>
        <IconButton {...props} color='warning' variant='tertiary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>

      <Tooltip render='color=danger variant=primary'>
        <IconButton {...props} color='danger' variant='primary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=danger variant=secondary'>
        <IconButton {...props} color='danger' variant='secondary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
      <Tooltip render='color=danger variant=tertiary'>
        <IconButton {...props} color='danger' variant='tertiary'>
          <Dismiss24Regular aria-label='Close' />
        </IconButton>
      </Tooltip>
    </div>
  ),
})
