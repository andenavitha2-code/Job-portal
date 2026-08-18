import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react'
import type { SafeUser } from '@/types'
import * as authApi from '@/api/auth'
import type { RegisterPayload } from '@/api/auth'

const SESSION_KEY = 'job-portal.session-user-id'

interface AuthContextValue {
  user: SafeUser | null
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<SafeUser>
  register: (payload: RegisterPayload) => Promise<SafeUser>
  logout: () => void
  updateSessionUser: (user: SafeUser) => void
  clearError: () => void
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const storedId = localStorage.getItem(SESSION_KEY)
    if (!storedId) {
      setIsLoading(false)
      return
    }
    authApi
      .fetchUserById(storedId)
      .then(setUser)
      .catch(() => localStorage.removeItem(SESSION_KEY))
      .finally(() => setIsLoading(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setError(null)
    try {
      const loggedInUser = await authApi.login(email, password)
      localStorage.setItem(SESSION_KEY, loggedInUser.id)
      setUser(loggedInUser)
      return loggedInUser
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to log in.'
      setError(message)
      throw err
    }
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setError(null)
    try {
      const newUser = await authApi.register(payload)
      localStorage.setItem(SESSION_KEY, newUser.id)
      setUser(newUser)
      return newUser
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to register.'
      setError(message)
      throw err
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  const updateSessionUser = useCallback((updated: SafeUser) => {
    setUser(updated)
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return (
    <AuthContext.Provider
      value={{ user, isLoading, error, login, register, logout, updateSessionUser, clearError }}
    >
      {children}
    </AuthContext.Provider>
  )
}
