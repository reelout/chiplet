/* istanbul ignore file */
import {
  darkColorSchemeClass,
  globalContainerClass,
  lightColorSchemeClass,
  lightDarkColorSchemeClass,
} from '#theme/global.css'
import { theme, themeClass } from '#theme/theme'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import addonLinks from '@storybook/addon-links'
import addonThemes, { withThemeFromJSXProvider } from '@storybook/addon-themes'
import addonVitest from '@storybook/addon-vitest'
import { definePreview } from '@storybook/react-vite'
import clsx from 'clsx'
import { useLayoutEffect, type PropsWithChildren } from 'react'

const _autoTheme = {}
const _lightTheme = {}
const _darkTheme = {}

const preview = definePreview({
  addons: [addonA11y(), addonDocs(), addonLinks(), addonThemes(), addonVitest()],
  parameters: {
    actions: {
      argTypesRegex: '^on[A-Z].*',
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /(date|time)$/i,
      },
    },
    docs: {
      container: (props: PropsWithChildren<DocsContainerProps>) => (
        <div className={clsx(themeClass, lightDarkColorSchemeClass)}>
          <DocsContainer {...props} />
        </div>
      ),
    },
  },
  decorators: [
    withThemeFromJSXProvider({
      themes: { auto: _autoTheme, light: _lightTheme, dark: _darkTheme },
      defaultTheme: 'auto',
      Provider(props: PropsWithChildren<{ theme: object }>) {
        const colorScheme =
          props.theme === _lightTheme ? 'light' : props.theme === _darkTheme ? 'dark' : 'auto'

        const schemeClass =
          colorScheme === 'light'
            ? lightColorSchemeClass
            : colorScheme === 'dark'
              ? darkColorSchemeClass
              : undefined

        useLayoutEffect(() => {
          const classes = [...themeClass.split(' '), globalContainerClass]

          if (schemeClass) classes.push(schemeClass)

          document.body.classList.add(...classes)
          document.body.style.background = theme.color.background.primary

          return () => {
            document.body.classList.remove(...classes)
            document.body.style.background = ''
          }
        }, [schemeClass])

        return props.children
      },
    }),
  ],
})

export default preview
