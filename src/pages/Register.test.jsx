import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authValue, renderWithProviders } from '../test/renderWithProviders'
import Register from './Register'

async function fill(values) {
  if (values.name !== undefined) await userEvent.type(screen.getByLabelText('Full name'), values.name)
  if (values.email !== undefined) await userEvent.type(screen.getByLabelText('Email'), values.email)
  if (values.password !== undefined) await userEvent.type(screen.getByLabelText('Password'), values.password)
  if (values.confirm !== undefined) await userEvent.type(screen.getByLabelText('Confirm password'), values.confirm)
  await userEvent.click(screen.getByRole('button', { name: /create account/i }))
}

describe('Register page', () => {
  it('requires every field', async () => {
    const { auth } = renderWithProviders(<Register />, { auth: authValue({ user: null }) })
    await fill({})
    expect(await screen.findByText('Full name is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(auth.register).not.toHaveBeenCalled()
  })

  it('rejects weak passwords', async () => {
    const { auth } = renderWithProviders(<Register />, { auth: authValue({ user: null }) })
    await fill({ name: 'Asha', email: 'a@example.com', password: 'password', confirm: 'password' })
    expect(await screen.findByText('Add an upper-case letter')).toBeInTheDocument()
    expect(auth.register).not.toHaveBeenCalled()
  })

  it('rejects mismatching confirmation', async () => {
    const { auth } = renderWithProviders(<Register />, { auth: authValue({ user: null }) })
    await fill({ name: 'Asha', email: 'a@example.com', password: 'Str0ng!Passw0rd', confirm: 'Different1!' })
    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(auth.register).not.toHaveBeenCalled()
  })

  it('registers with valid input', async () => {
    const { auth } = renderWithProviders(<Register />, { auth: authValue({ user: null }) })
    await fill({ name: ' Asha Rao ', email: 'a@example.com', password: 'Str0ng!Passw0rd', confirm: 'Str0ng!Passw0rd' })
    await waitFor(() => expect(auth.register).toHaveBeenCalledWith('Asha Rao', 'a@example.com', 'Str0ng!Passw0rd'))
  })
})
