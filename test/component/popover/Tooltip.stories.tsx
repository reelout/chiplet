import { Button } from '#component/button/Button'
import { Tooltip, type TooltipProps } from '#component/popover/Tooltip'
import { Position } from '#hook/popover/useAnchorPositioning'
import type { PositioningOptions } from '#hook/popover/usePositioning'
import { useRef } from 'react'
import { expect, fireEvent, fn, waitForElementToBeRemoved, within } from 'storybook/test'
import { preview } from '../../support/preview'

const meta = preview.meta({
  title: 'component/popover/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
  argTypes: {
    positioning: {
      control: 'radio',
      options: Position,
      mapping: Object.fromEntries(
        Position.map((position) => [position, { position } satisfies PositioningOptions])
      ),
    },
  },
  args: {
    delay: 200,
    positioning: 'below' as unknown as PositioningOptions,
    onToggle: fn(),
  } satisfies TooltipProps,
})

export const Playground = meta.story({
  parameters: { controls: { exclude: ['render', 'children'] } },
  args: {
    defaultOpen: false,
  } satisfies TooltipProps,
  render: (props) => (
    <Tooltip
      {...props}
      key={String(props.defaultOpen)}
      render={'Focus or hover over the button to see the tooltip.'}
    >
      <Button>Button</Button>
    </Tooltip>
  ),
  play: async ({ args, canvas, userEvent, step }) => {
    canvas = within(document.body)

    expect(canvas.queryByRole('tooltip')).toBeNull()
    expect(canvas.queryByRole('tooltip', { hidden: true })).toBeInstanceOf(HTMLDivElement)

    const anchor = canvas.getByRole('button', { name: 'Button' })
    const tooltip = canvas.getByRole('tooltip', { hidden: true })

    expect(anchor).toBeInstanceOf(HTMLButtonElement)
    expect(anchor).toHaveAttribute(
      'aria-describedby',
      expect.stringMatching(/^tooltip-[a-z0-9]{8}$/)
    )
    expect(anchor.ariaDescribedByElements).toEqual([tooltip])
    expect(tooltip).toBeInstanceOf(HTMLDivElement)
    expect(tooltip).toHaveAttribute('id', anchor.getAttribute('aria-describedby'))
    expect(tooltip).toHaveAttribute('role', 'tooltip')
    expect(tooltip).not.toBeVisible()

    await step('open tooltip', async () => {
      await fireEvent.focusIn(anchor)
    })

    expect(anchor.ariaDescribedByElements).toEqual([tooltip])
    expect(tooltip).toBeVisible()
    expect(tooltip).toHaveStyle({
      blockSize: '32px',
      paddingBlock: '6px',
      paddingInline: '8px',
    })

    await step('close tooltip', async () => {
      await fireEvent.focusOut(anchor)
    })

    await waitForElementToBeRemoved(() => canvas.queryByRole('tooltip'))

    expect(anchor.ariaDescribedByElements).toEqual([tooltip])
    expect(tooltip).not.toBeVisible()

    expect(args.onToggle).toHaveBeenCalledTimes(2)
    expect(args.onToggle).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ type: 'focus', target: anchor }),
      true
    )
    expect(args.onToggle).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ type: 'blur', target: anchor }),
      false
    )
  },
})

export const StructuredContent = meta.story({
  parameters: { controls: { exclude: ['render', 'children', 'defaultOpen'] } },
  args: { defaultOpen: true } satisfies TooltipProps,
  render: (props) => (
    <Tooltip
      {...props}
      render={
        <>
          <span>Copy</span>
          <span>Ctrl+C</span>
        </>
      }
    >
      <Button>Button</Button>
    </Tooltip>
  ),
  play: async ({ canvas }) => {
    canvas = within(document.body)

    const tooltip = canvas.getByRole('tooltip')
    const label = tooltip.children[0]
    const shortcut = tooltip.children[1]

    if (!(label instanceof HTMLElement) || !(shortcut instanceof HTMLElement)) {
      throw new Error('Tooltip content was not rendered')
    }

    const style = getComputedStyle(tooltip)

    expect(style.display).toBe('flex')
    expect(style.columnGap).toBe('4px')
    expect(style.alignItems).toBe('center')
    expect(label.getBoundingClientRect().top).toBeCloseTo(shortcut.getBoundingClientRect().top, 0)
  },
})

export const Positioning = meta.story({
  parameters: {
    controls: {
      exclude: ['render', 'children', 'delay', 'positioning', 'defaultOpen', 'open'],
    },
  },
  render: function Component(props) {
    const anchorRef = useRef<HTMLButtonElement>(null)

    return (
      <>
        <button
          ref={anchorRef}
          aria-label='anchor'
          style={{
            boxSizing: 'border-box',
            inlineSize: '27.5rem',
            blockSize: '12.5rem',
            textAlign: 'center',
            background: `repeating-conic-gradient(#0000 0 25%, #8888 0 50%) 0 0 / 5rem 5rem`,
            border: 'none',
          }}
        />
        {Position.map((position, index) => (
          <Tooltip
            {...props}
            key={position}
            style={{
              boxSizing: 'border-box',
              display: 'flex',
              placeContent: 'center',
              placeItems: 'center',
              inlineSize: '7.5rem',
              blockSize: '2.5rem',
              padding: '0.75rem',
              overflow: 'visible',
              border: '0px solid #888',
            }}
            delay={0}
            positioning={{ position, anchorRef }}
            open={true}
            render={() => <div>{position}</div>}
            aria-label={position}
          />
        ))}
      </>
    )
  },
  play: async ({ args, canvas, userEvent, step }) => {
    canvas = within(document.body)

    for (const position of Position) {
      await step(`verify ${position} positioning`, () => {
        const anchor = canvas.getByRole('button', { name: 'anchor' })
        const tooltip = canvas.getByRole('tooltip', { name: position })

        expect(anchor).toBeInstanceOf(HTMLButtonElement)
        expect(tooltip).toBeInstanceOf(HTMLDivElement)
        expect(anchor.ariaDescribedByElements).toBe(null)
      })
    }
  },
})
