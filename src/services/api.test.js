import axios from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { __testing, errorMessage, fieldErrors, setAuthFailureHandler, tokenStore } from './api'

const { api, refreshClient } = __testing

function unauthorized(config) {
  return new axios.AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, { status: 401, data: { message: 'Authentication is required.' }, headers: {}, config })
}
const ok = (config, data) => ({ data, status: 200, statusText: 'OK', headers: {}, config })

describe('api client token refresh', () => {
  let refreshCalls
  let onFailure

  beforeEach(() => {
    refreshCalls = 0
    onFailure = vi.fn()
    tokenStore.set('old')
    setAuthFailureHandler(onFailure)
    refreshClient.defaults.adapter = async (config) => {
      refreshCalls += 1
      await new Promise((r) => setTimeout(r, 20))
      return ok(config, { accessToken: 'new', user: {} })
    }
    api.defaults.adapter = async (config) => {
      if (config.headers.Authorization !== 'Bearer new') throw unauthorized(config)
      return ok(config, { hello: 'world' })
    }
  })
  afterEach(() => tokenStore.set(null))

  it('sends the access token and the CSRF header', async () => {
    tokenStore.set('new')
    let seen
    api.defaults.adapter = async (config) => {
      seen = config.headers
      return ok(config, {})
    }
    await api.get('/anything')
    expect(seen.Authorization).toBe('Bearer new')
    expect(seen['X-Requested-With']).toBe('XMLHttpRequest')
  })

  it('refreshes once on 401 and retries the request', async () => {
    const response = await api.get('/interviews')
    expect(response.data).toEqual({ hello: 'world' })
    expect(refreshCalls).toBe(1)
    expect(tokenStore.get()).toBe('new')
  })

  it('shares a single refresh between parallel requests', async () => {
    const results = await Promise.all([api.get('/a'), api.get('/b'), api.get('/c')])
    expect(results.every((r) => r.data.hello === 'world')).toBe(true)
    expect(refreshCalls).toBe(1)
  })

  it('signs the user out when the refresh fails', async () => {
    refreshClient.defaults.adapter = async (config) => {
      throw unauthorized(config)
    }
    await expect(api.get('/interviews')).rejects.toMatchObject({ response: { status: 401 } })
    expect(onFailure).toHaveBeenCalledTimes(1)
    expect(tokenStore.get()).toBeNull()
  })

  it('does not try to refresh failed login or register calls', async () => {
    api.defaults.adapter = async (config) => {
      throw unauthorized(config)
    }
    await expect(api.post('/auth/login', {})).rejects.toBeDefined()
    expect(refreshCalls).toBe(0)
  })
})

describe('error helpers', () => {
  it('extracts messages and field errors', () => {
    expect(errorMessage({ response: { data: { message: 'Nope' } } })).toBe('Nope')
    expect(errorMessage({ code: 'ERR_NETWORK' })).toMatch(/Cannot reach the server/)
    expect(errorMessage({}, 'fallback')).toBe('fallback')
    expect(fieldErrors({ response: { data: { fieldErrors: [{ field: 'email', message: 'bad' }] } } })).toEqual({ email: 'bad' })
    expect(fieldErrors({})).toEqual({})
  })
})
