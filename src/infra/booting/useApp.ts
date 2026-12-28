import { use } from 'react'
import { AppContext } from './AppContext'

export function useApp() {
  return use(AppContext)
}
