import { darkColorSchemeClass, lightColorSchemeClass } from '#theme'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import Shell from '../../../src/infra/booting/Shell'

test('Shell - props', () => {
  const { container, rerender } = render(null, {
    container: document,
  })

  {
    rerender(<Shell app={{}} />)

    expect(container.querySelector('html')).toBeDefined()
    expect(container.querySelector('html')).not.toHaveAttribute('lang')
    expect(container.querySelector('html')).not.toHaveAttribute('dir')

    expect(container.querySelector('head')).toBeDefined()
    expect(container.querySelector('title')).toHaveTextContent('')
    expect(container.querySelector('meta[name="color-scheme"]')).toHaveAttribute(
      'content',
      'light dark'
    )

    expect(container.querySelector('body')).toBeDefined()
    expect(container.querySelector('body')).not.toHaveClass(lightColorSchemeClass)
    expect(container.querySelector('body')).not.toHaveClass(darkColorSchemeClass)
  }

  {
    rerender(<Shell app={{ lang: 'zh-Hans', dir: 'ltr' }} />)
    expect(container.documentElement).toHaveAttribute('lang', 'zh-Hans')
    expect(container.documentElement).toHaveAttribute('dir', 'ltr')
  }

  {
    rerender(<Shell app={{ title: 'Test Title' }} />)
    expect(container.title).toBe('Test Title')
  }

  {
    rerender(<Shell app={{ theme: 'light' }} />)
    expect(container.body).toHaveClass(lightColorSchemeClass)

    rerender(<Shell app={{ theme: 'dark' }} />)
    expect(container.body).toHaveClass(darkColorSchemeClass)
  }
})
