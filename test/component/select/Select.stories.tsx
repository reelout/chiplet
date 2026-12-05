import { Select } from '#component/select/Select'
import { fn } from 'storybook/test'
import { preview } from '../../support/preview'

const meta = preview.meta({
  title: 'component/select/Select',
  component: Select,
  args: { onChange: fn() },
})

export const Playground = meta.story({
  args: {
    multiple: false,
    disabled: false,
    defaultOpen: false,
  },
  render: (props) => (
    <Select
      {...props}
      key={`${props.multiple}|${props.defaultOpen}`}
      lang='zh'
      title='Select'
      placeholder='Select'
      options={[
        { value: 'apple', label: 'Apple', key: 'apple' },
        { value: 'banana', label: 'Banana', key: 0 },
        { value: 'blueberry', label: 'Blueberry', key: 1n },
        { value: 'grape', label: 'Grape', key: null },
        { value: 'mango', label: 'Mango', key: undefined },
        { value: 'orange', label: 'Orange' },
        { value: 'peach', label: 'Peach' },
        { value: 'pineapple', label: 'Pineapple', disabled: true },
        { value: 'strawberry', label: 'Strawberry' },
        { value: 'watermelon', label: 'Watermelon' },
      ]}
    />
  ),
})
