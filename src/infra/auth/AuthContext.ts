import type { createAuthClient } from 'better-auth/react'
import { createContext } from 'react'

export interface AuthContext extends ReturnType<typeof createAuthClient> {}

export const AuthContext = createContext<AuthContext | null>(null)
