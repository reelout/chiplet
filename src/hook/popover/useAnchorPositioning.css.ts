import { createVar, generateIdentifier } from '@vanilla-extract/css'

export const positionOffsetVar = createVar()

// Unique suffix for the '@position-try' at-rule names.
export const positionTryId = generateIdentifier({ debugId: '', debugFileName: false })
