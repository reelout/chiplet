import { Spinner, type SpinnerProps } from '#component/progress/Spinner'
import { expect } from 'storybook/test'
import { preview } from '../../support/preview'
import { ItemStyle, LayoutStyle } from './style.css'

const meta = preview.meta({
  title: 'component/progress/Spinner',
  component: Spinner,
  parameters: { layout: 'centered' },
  args: { size: 'medium' } satisfies SpinnerProps,
})

export const Playground = meta.story({
  args: {
    'aria-label': 'Loading',
  } satisfies SpinnerProps,
  play: async ({ args, canvas, userEvent, step }) => {
    const el = canvas.getByRole('progressbar')

    expect(el).toBeInstanceOf(HTMLDivElement)
    expect(el).toHaveAttribute('role', 'progressbar')
    expect(el).toHaveAttribute('aria-label', 'Loading')
  },
})

export const Size = meta.story({
  parameters: { controls: { exclude: ['size'] } },
  render: (props) => (
    <div className={LayoutStyle}>
      <div className={ItemStyle}>
        <Spinner {...props} size='small' aria-label='Small' />
        <span>Small</span>
      </div>
      <div className={ItemStyle}>
        <Spinner {...props} size='medium' aria-label='Medium' />
        <span>Medium</span>
      </div>
      <div className={ItemStyle}>
        <Spinner {...props} size='large' aria-label='Large' />
        <span>Large</span>
      </div>
    </div>
  ),
  play: async ({ args, canvas, userEvent, step }) => {
    expect(canvas.getByRole('progressbar', { name: 'Small' })).toHaveStyle({
      inlineSize: '16px',
      blockSize: '16px',
    })
    expect(canvas.getByRole('progressbar', { name: 'Medium' })).toHaveStyle({
      inlineSize: '20px',
      blockSize: '20px',
    })
    expect(canvas.getByRole('progressbar', { name: 'Large' })).toHaveStyle({
      inlineSize: '24px',
      blockSize: '24px',
    })
  },
})
