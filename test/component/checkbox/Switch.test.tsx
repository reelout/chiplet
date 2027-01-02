import { Switch } from '#component/checkbox/Switch'
import { switchRecipe } from '#component/checkbox/Switch.css'
import { render } from '@testing-library/react'
import { createRef } from 'react'
import { expect, test } from 'vitest'

test('merges the slot root class name with the base style', () => {
  const { getByRole } = render(
    <Switch className='root' slot={{ root: { className: 'slot-root' } }} />
  )

  expect(getByRole('switch').parentElement).toHaveClass(
    switchRecipe({ size: 'medium' }),
    'slot-root',
    'root'
  )
})

test('forwards the ref to the native switch input', () => {
  const ref = createRef<HTMLInputElement>()
  const { getByRole } = render(<Switch ref={ref} />)

  expect(ref.current).toBe(getByRole('switch'))
  expect(ref.current).toHaveAttribute('type', 'checkbox')
  expect(ref.current).toHaveAttribute('role', 'switch')
  expect(ref.current?.value).toBe('on')
})
