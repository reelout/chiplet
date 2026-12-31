'use client'
import { generateUniqueId } from '../../util/random/generateUniqueId'
import { useConst } from './useConst'

export function useUniqueId(prefix?: string, suffix?: string) {
  return useConst(() => {
    return generateUniqueId(prefix, suffix)
  })
}
