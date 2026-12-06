import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext'
import * as api from '../services/api'

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, refreshSession: vi.fn(), setAuthFailureHandler: vi.fn() }
})

function Probe() {
  const { status, user } = useAuth()
  return <p>{status}:{user?.fullName || 'nobody'}</p>
}

describe('AuthProvider', () => {
  beforeEach(() => vi.clearAllMocks())

  it('restores the session from the refresh cookie on load', async () => {
    api.refreshSession.mockResolvedValue({ accessToken: 't', user: { fullName: 'Asha' } })
    render(<AuthProvider><Probe /></AuthProvider>)
    expect(screen.getByText('loading:nobody')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('authenticated:Asha')).toBeInTheDocument())
  })

  it('is anonymous when there is no valid refresh cookie', async () => {
    api.refreshSession.mockRejectedValue(new Error('401'))
    render(<AuthProvider><Probe /></AuthProvider>)
    await waitFor(() => expect(screen.getByText('anonymous:nobody')).toBeInTheDocument())
  })
})
