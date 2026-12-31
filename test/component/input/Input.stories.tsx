import type { InputProps, InputSize, InputVariant } from '#component/input/Input'
import { Input } from '#component/input/Input'
import { expect, fn } from 'storybook/test'
import { preview } from '../../support/preview'
import { LayoutStyle } from './style.css'

const meta = preview.meta({
  title: 'component/input/Input',
  component: Input,
  parameters: { layout: 'fullscreen' },
  args: {
    variant: 'primary',
    size: 'medium',
    defaultValue: '',
    onChange: fn(),
  } satisfies InputProps,
})

export const Playground = meta.story({
  argTypes: {
    variant: {
      control: { type: 'radio' },
      options: ['primary', 'secondary'] satisfies InputVariant[],
    },
    size: {
      control: { type: 'radio' },
      options: ['small', 'medium', 'large'] satisfies InputSize[],
    },
  },
  args: {
    variant: 'primary',
    size: 'medium',
    name: 'name',
    placeholder: 'Placeholder',
    defaultValue: '',
    readOnly: false,
    disabled: false,
  } satisfies InputProps,
  render: (props) => (
    <div key={String(props.defaultValue)} className={LayoutStyle}>
      <Input {...props} autoComplete='off' />
    </div>
  ),
})

export const Variant = meta.story({
  parameters: { controls: { exclude: ['variant', 'name', 'placeholder', 'autoComplete'] } },
  render: (props) => (
    <div key={String(props.defaultValue)} className={LayoutStyle}>
      <Input {...props} variant='primary' name='primary' placeholder='Primary' autoComplete='off' />
      <Input
        {...props}
        variant='secondary'
        name='secondary'
        placeholder='Secondary'
        autoComplete='off'
      />
    </div>
  ),
})

export const Size = meta.story({
  parameters: { controls: { exclude: ['size', 'name', 'placeholder', 'autoComplete'] } },
  render: (props) => (
    <div key={String(props.defaultValue)} className={LayoutStyle}>
      <Input {...props} size='small' name='small' placeholder='Small' autoComplete='off' />
      <Input {...props} size='medium' name='medium' placeholder='Medium' autoComplete='off' />
      <Input {...props} size='large' name='large' placeholder='Large' autoComplete='off' />
    </div>
  ),
})

export const Disabled = meta.story({
  parameters: {
    controls: {
      exclude: [
        'disabled',
        'variant',
        'name',
        'placeholder',
        'aria-invalid',
        'readOnly',
        'autoComplete',
      ],
    },
  },
  args: {
    disabled: true,
  } satisfies InputProps,
  render: (props) => (
    <div key={String(props.defaultValue)} className={LayoutStyle}>
      <Input {...props} variant='primary' name='primary' placeholder='Primary' autoComplete='off' />
      <Input
        {...props}
        variant='secondary'
        name='secondary'
        placeholder='Secondary'
        autoComplete='off'
      />
      <Input
        {...props}
        variant='primary'
        name='invalid'
        placeholder='Disabled invalid'
        aria-invalid='true'
        autoComplete='off'
      />
      <Input
        {...props}
        variant='secondary'
        name='readonly'
        placeholder='Disabled read only'
        readOnly={true}
        autoComplete='off'
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const primary = canvas.getByPlaceholderText('Primary').parentElement
    const secondary = canvas.getByPlaceholderText('Secondary').parentElement
    const invalid = canvas.getByPlaceholderText('Disabled invalid').parentElement
    const readOnly = canvas.getByPlaceholderText('Disabled read only').parentElement

    if (!primary || !secondary || !invalid || !readOnly) {
      throw new Error('Input roots were not rendered')
    }

    const primaryStyle = getComputedStyle(primary)
    const secondaryStyle = getComputedStyle(secondary)
    const invalidStyle = getComputedStyle(invalid)
    const readOnlyStyle = getComputedStyle(readOnly)

    expect(secondaryStyle.borderColor).toBe(primaryStyle.borderColor)
    expect(secondaryStyle.backgroundColor).toBe(primaryStyle.backgroundColor)
    expect(secondaryStyle.color).toBe(primaryStyle.color)
    expect(invalidStyle.borderColor).toBe(primaryStyle.borderColor)
    expect(readOnlyStyle.borderColor).toBe(primaryStyle.borderColor)
    expect(primaryStyle.borderStyle).toBe('solid')
    expect(secondaryStyle.borderStyle).toBe('solid')
    expect(invalidStyle.borderStyle).toBe('solid')
    expect(readOnlyStyle.borderStyle).toBe('solid')
  },
})

export const ReadOnly = meta.story({
  render: () => (
    <div className={LayoutStyle}>
      <Input
        readOnly={true}
        name='readonly-primary'
        placeholder='Read only primary'
        autoComplete='off'
      />
      <Input
        readOnly={true}
        variant='secondary'
        name='readonly-secondary'
        placeholder='Read only secondary'
        autoComplete='off'
      />
      <Input name='editable' placeholder='Editable' autoComplete='off' />
    </div>
  ),
  play: async ({ canvas }) => {
    const primary = canvas.getByPlaceholderText('Read only primary').parentElement
    const secondary = canvas.getByPlaceholderText('Read only secondary').parentElement
    const control = canvas.getByPlaceholderText('Editable').parentElement

    if (!primary || !secondary || !control) throw new Error('Input roots were not rendered')

    const primaryStyle = getComputedStyle(primary)
    const secondaryStyle = getComputedStyle(secondary)
    const controlStyle = getComputedStyle(control)

    expect(primaryStyle.borderStyle).toBe('dashed')
    expect(secondaryStyle.borderStyle).toBe('dashed')
    expect(secondaryStyle.borderColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(primaryStyle.backgroundColor).not.toBe(controlStyle.backgroundColor)
    expect(secondaryStyle.backgroundColor).not.toBe(controlStyle.backgroundColor)
    expect(primaryStyle.borderColor).not.toBe(controlStyle.borderColor)
    expect(secondaryStyle.borderColor).not.toBe(controlStyle.borderColor)
  },
})

export const FileInput = meta.story({
  render: () => (
    <div className={LayoutStyle}>
      <Input type='file' aria-label='File input' />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('File input')
    const root = input.parentElement

    if (!root) throw new Error('Input root was not rendered')

    expect(getComputedStyle(root).borderStyle).toBe('solid')
  },
})

export const ReadOnlyFocus = meta.story({
  parameters: { controls: { exclude: ['readOnly', 'name', 'placeholder', 'autoComplete'] } },
  args: {
    readOnly: true,
  } satisfies InputProps,
  render: (props) => (
    <div key={String(props.defaultValue)} className={LayoutStyle}>
      <Input {...props} name='readonly' placeholder='Read only' autoComplete='off' />
      <Input name='editable' placeholder='Editable' autoComplete='off' />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    const input = canvas.getByPlaceholderText('Read only')
    const root = input.parentElement
    const control = canvas.getByPlaceholderText('Editable').parentElement

    expect(input).toHaveFocus()
    if (!root || !control) throw new Error('Input roots were not rendered')

    const rootStyle = getComputedStyle(root)
    const controlStyle = getComputedStyle(control)

    expect(rootStyle.outlineStyle).toBe('solid')
    expect(rootStyle.backgroundColor).not.toBe(controlStyle.backgroundColor)
    expect(rootStyle.color).not.toBe(controlStyle.color)
    expect(rootStyle.borderStyle).toBe('dashed')
  },
})

export const InvalidFocus = meta.story({
  parameters: {
    controls: { exclude: ['aria-invalid', 'name', 'placeholder', 'autoComplete'] },
  },
  args: {
    'aria-invalid': 'grammar',
  } satisfies InputProps,
  render: (props) => (
    <div key={String(props.defaultValue)} className={LayoutStyle}>
      <Input {...props} name='invalid' placeholder='Invalid' autoComplete='off' />
      <Input name='valid' placeholder='Valid' autoComplete='off' />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    const input = canvas.getByPlaceholderText('Invalid')
    const root = input.parentElement
    const control = canvas.getByPlaceholderText('Valid').parentElement

    expect(input).toHaveFocus()
    if (!root || !control) throw new Error('Input roots were not rendered')

    const rootStyle = getComputedStyle(root)
    const controlStyle = getComputedStyle(control)

    expect(rootStyle.outlineStyle).toBe('solid')
    expect(rootStyle.borderColor).not.toBe(controlStyle.borderColor)
    expect(rootStyle.borderStyle).toBe('dashed')
  },
})
