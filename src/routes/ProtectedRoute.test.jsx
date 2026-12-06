import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { authValue, renderWithProviders } from '../test/renderWithProviders'
import ProtectedRoute from './ProtectedRoute'

function tree(role) {
  return (
    <Routes>
      <Route path="/login" element={<h1>Login page</h1>} />
      <Route path="/unauthorized" element={<h1>Unauthorized page</h1>} />
      <Route element={<ProtectedRoute role={role} />}>
        <Route path="/secret" element={<h1>Secret content</h1>} />
      </Route>
    </Routes>
  )
}

describe('ProtectedRoute', () => {
  it('redirects anonymous visitors to the login page', () => {
    renderWithProviders(tree(), { route: '/secret', auth: authValue({ user: null }) })
    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument()
  })

  it('shows protected content to signed-in users', () => {
    renderWithProviders(tree(), { route: '/secret' })
    expect(screen.getByText('Secret content')).toBeInTheDocument()
  })

  it('shows a loading state while the session is being restored', () => {
    renderWithProviders(tree(), { route: '/secret', auth: authValue({ user: null, status: 'loading' }) })
    expect(screen.getByRole('status')).toHaveTextContent(/checking your session/i)
    expect(screen.queryByText('Login page')).not.toBeInTheDocument()
  })

  it('sends users without the required role to the unauthorized page', () => {
    renderWithProviders(tree('ADMIN'), { route: '/secret' })
    expect(screen.getByText('Unauthorized page')).toBeInTheDocument()
  })

  it('lets users with the required role in', () => {
    const auth = authValue({ user: { id: 2, email: 'admin@example.com', fullName: 'Admin', roles: ['USER', 'ADMIN'] } })
    renderWithProviders(tree('ADMIN'), { route: '/secret', auth })
    expect(screen.getByText('Secret content')).toBeInTheDocument()
  })
})
