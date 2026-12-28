import { darkColorSchemeClass, lightColorSchemeClass, rootClass, themeClass } from '#theme'
import { clsx } from 'clsx'
import { observer } from 'mobx-react-lite'
import { AppContext } from './AppContext'

interface ShellProps {
  app: AppContext
}

export default observer(function Shell(props: React.PropsWithChildren<ShellProps>) {
  const { app } = props

  return (
    <html lang={app.lang} dir={app.dir}>
      <head>
        <meta charSet='UTF-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1.0' />
        <meta name='color-scheme' content='light dark' />
        <title>{app.title}</title>
      </head>
      <body
        className={clsx(
          themeClass,
          rootClass,
          app.theme === 'light' && lightColorSchemeClass,
          app.theme === 'dark' && darkColorSchemeClass
        )}
      >
        <AppContext value={app}>{props.children}</AppContext>
      </body>
    </html>
  )
})
