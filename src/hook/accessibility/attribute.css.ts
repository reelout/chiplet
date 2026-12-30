import { generateIdentifier } from '@vanilla-extract/css'

function createId<P extends string>(prefix: P) {
  return (prefix + generateIdentifier({ debugId: '', debugFileName: false })) as `${P}${string}`
}

export const focusVisibleAttr = createId('data-focus-visible-')

export const activeAttr = createId('data-active-')

export const disabledAttr = 'aria-disabled'
