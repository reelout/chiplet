import { NuqsAdapter } from 'nuqs/adapters/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { logger } from '../logging'
import type { AppContext } from './AppContext'
import Shell from './Shell'

interface Config {
  App: React.ComponentType
  app: AppContext
}

export function bootstrap(config: Config) {
  const debug = new URLSearchParams(location.search).get('debug') === 'true'

  logger.configure({ debug })

  const root = createRoot(document)

  root.render(
    <StrictMode>
      <NuqsAdapter>
        <Shell app={config.app}>
          <config.App />
        </Shell>
      </NuqsAdapter>
    </StrictMode>
  )

  return () => {
    root.unmount()
    logger.dispose()
  }
}
