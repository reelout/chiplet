import { use } from 'react'
import invariant from 'tiny-invariant'
import { AuthContext } from './AuthContext'

export function useAuth() {
  const auth = use(AuthContext)

  invariant(auth, 'Auth client has not been initialized.')

  return auth
}
