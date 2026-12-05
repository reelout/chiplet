import { Switch } from '#component/checkbox/Switch'
import { switchRecipe } from '#component/checkbox/Switch.css'
import { render } from '@testing-library/react'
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
