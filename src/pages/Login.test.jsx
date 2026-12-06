import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { authValue, renderWithProviders } from '../test/renderWithProviders'
import Login from './Login'

describe('Login page', () => {
  it('shows validation errors and does not call the server for empty input', async () => {
    const { auth } = renderWithProviders(<Login />, { auth: authValue({ user: null }) })
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }))
    expect(await screen.findByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(auth.login).not.toHaveBeenCalled()
  })

  it('rejects a badly formatted email', async () => {
    const { auth } = renderWithProviders(<Login />, { auth: authValue({ user: null }) })
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.type(screen.getByLabelText('Password'), 'x')
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }))
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(auth.login).not.toHaveBeenCalled()
  })

  it('submits trimmed credentials', async () => {
    const { auth } = renderWithProviders(<Login />, { auth: authValue({ user: null }) })
    await userEvent.type(screen.getByLabelText('Email'), ' a@example.com ')
    await userEvent.type(screen.getByLabelText('Password'), 'Secret1!pw')
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }))
    await waitFor(() => expect(auth.login).toHaveBeenCalledWith('a@example.com', 'Secret1!pw'))
  })

  it('shows the server error when sign in fails', async () => {
    const auth = authValue({ user: null, login: vi.fn().mockRejectedValue({ response: { status: 401, data: { message: 'Invalid email or password.' } } }) })
    renderWithProviders(<Login />, { auth })
    await userEvent.type(screen.getByLabelText('Email'), 'a@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.')
  })
})
