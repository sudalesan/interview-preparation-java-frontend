import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authService from '../services/authService'
import { refreshSession, setAuthFailureHandler, tokenStore } from '../services/api'

export const AuthContext = createContext(null)

/**
 * Session state. On load the app asks the server for a new access token using the HttpOnly refresh cookie, so a
 * page reload keeps the user signed in without storing any token in JavaScript-readable storage.
 */
export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null })

  const clearSession = useCallback(() => {
    tokenStore.set(null)
    setState({ status: 'anonymous', user: null })
  }, [])

  useEffect(() => {
    setAuthFailureHandler(clearSession)
    let cancelled = false
    refreshSession()
      .then((data) => !cancelled && setState({ status: 'authenticated', user: data.user }))
      .catch(() => !cancelled && setState({ status: 'anonymous', user: null }))
    return () => {
      cancelled = true
    }
  }, [clearSession])

  const login = useCallback(async (email, password) => {
    const data = await authService.login({ email, password })
    tokenStore.set(data.accessToken)
    setState({ status: 'authenticated', user: data.user })
    return data.user
  }, [])

  const register = useCallback(async (fullName, email, password) => {
    await authService.register({ fullName, email, password })
    return login(email, password)
  }, [login])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      clearSession()
    }
  }, [clearSession])

  const updateUser = useCallback((user) => setState((s) => ({ ...s, user })), [])

  const value = useMemo(
    () => ({
      status: state.status,
      user: state.user,
      isAuthenticated: state.status === 'authenticated',
      hasRole: (role) => Boolean(state.user?.roles?.includes(role)),
      login,
      register,
      logout,
      clearSession,
      updateUser,
    }),
    [state, login, register, logout, clearSession, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
