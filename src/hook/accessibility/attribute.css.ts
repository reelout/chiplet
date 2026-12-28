import { generateIdentifier } from '@vanilla-extract/css'

function createId<P extends string>(prefix: P) {
  return (prefix + generateIdentifier({ debugId: '', debugFileName: false })) as `${P}${string}`
}

export const VirtualFocus = createId('data-focus-visible-')

export const VirtualActive = createId('data-active-')

export const VirtualDisabled = 'aria-disabled'
