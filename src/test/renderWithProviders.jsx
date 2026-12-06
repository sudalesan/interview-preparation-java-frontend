import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { AuthContext } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'

export function authValue(overrides = {}) {
  const user = overrides.user === undefined ? { id: 1, email: 'a@example.com', fullName: 'Asha Rao', roles: ['USER'] } : overrides.user
  return {
    status: overrides.status || (user ? 'authenticated' : 'anonymous'),
    user,
    isAuthenticated: Boolean(user),
    hasRole: (r) => Boolean(user?.roles?.includes(r)),
    login: vi.fn().mockResolvedValue(user),
    register: vi.fn().mockResolvedValue(user),
    logout: vi.fn().mockResolvedValue(undefined),
    clearSession: vi.fn(),
    updateUser: vi.fn(),
    ...overrides,
  }
}

export function renderWithProviders(ui, { route = '/', auth = authValue() } = {}) {
  return {
    auth,
    ...render(
      <ToastProvider>
        <AuthContext.Provider value={auth}>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>,
    ),
  }
}
