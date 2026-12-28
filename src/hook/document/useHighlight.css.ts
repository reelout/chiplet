import { generateIdentifier } from '@vanilla-extract/css'

export const highlightName = ('highlight-' +
  generateIdentifier({ debugId: '', debugFileName: false })) as `highlight-${string}`
