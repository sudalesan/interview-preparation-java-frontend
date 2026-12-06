import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

// The access token lives in memory only (never localStorage), so XSS cannot read a long-lived credential.
// The refresh token is an HttpOnly cookie that JavaScript cannot see.
let accessToken = null
let onAuthFailure = () => {}

export const tokenStore = {
  get: () => accessToken,
  set: (token) => {
    accessToken = token
  },
}

export function setAuthFailureHandler(handler) {
  onAuthFailure = handler
}

const defaults = {
  baseURL,
  timeout: 20000,
  withCredentials: true, // send the refresh cookie
  headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
}

const api = axios.create(defaults)
const refreshClient = axios.create(defaults)

let refreshPromise = null

/** One refresh at a time: parallel callers share the same request (refresh tokens rotate, so a second call would fail). */
export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post('/auth/refresh')
      .then((response) => {
        accessToken = response.data.accessToken
        return response.data
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status
    const isAuthCall = original?.url?.startsWith('/auth/')
    if (status === 401 && original && !original._retried && !isAuthCall) {
      original._retried = true
      try {
        await refreshSession()
        original.headers.Authorization = `Bearer ${accessToken}`
        return api(original)
      } catch {
        accessToken = null
        onAuthFailure()
      }
    }
    return Promise.reject(error)
  },
)

/** A readable message from an API error (the server sends { message, fieldErrors }). */
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection and try again.'
  return error?.response?.data?.message || fallback
}

/** Server-side validation errors as { fieldName: message }. */
export function fieldErrors(error) {
  const out = {}
  for (const item of error?.response?.data?.fieldErrors || []) out[item.field] = item.message
  return out
}

export const __testing = { api, refreshClient }
export default api
