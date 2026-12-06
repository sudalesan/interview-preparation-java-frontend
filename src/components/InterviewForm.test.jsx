import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../test/renderWithProviders'
import InterviewForm, { validateInterview } from './InterviewForm'

describe('InterviewForm', () => {
  it('requires company, role and date', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<InterviewForm onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: /save interview/i }))
    expect(await screen.findByText('Company name is required')).toBeInTheDocument()
    expect(screen.getByText('Job role is required')).toBeInTheDocument()
    expect(screen.getByText('Interview date and time are required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects an invalid meeting link', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<InterviewForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Company name'), 'Acme')
    await userEvent.type(screen.getByLabelText('Job role'), 'Developer')
    await userEvent.type(screen.getByLabelText('Meeting link (optional)'), 'javascript:alert(1)')
    expect(validateInterview({ companyName: 'a', jobRole: 'b', interviewAt: '2030-01-01T10:00', meetingLink: 'javascript:alert(1)' }).meetingLink).toMatch(/http/)
    expect(validateInterview({ companyName: 'a', jobRole: 'b', interviewAt: '2030-01-01T10:00', meetingLink: 'https://meet.example.com/x' }).meetingLink).toBe('')
  })

  it('submits a trimmed payload', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<InterviewForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Company name'), '  Acme  ')
    await userEvent.type(screen.getByLabelText('Job role'), 'Java Developer')
    await userEvent.type(screen.getByLabelText('Interview date and time'), '2030-05-01T10:30')
    await userEvent.click(screen.getByRole('button', { name: /save interview/i }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ companyName: 'Acme', jobRole: 'Java Developer', interviewAt: '2030-05-01T10:30', type: 'TECHNICAL' })
  })

  it('shows the server error when saving fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue({ response: { data: { message: 'Could not save right now.' } } })
    renderWithProviders(<InterviewForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Company name'), 'Acme')
    await userEvent.type(screen.getByLabelText('Job role'), 'Dev')
    await userEvent.type(screen.getByLabelText('Interview date and time'), '2030-05-01T10:30')
    await userEvent.click(screen.getByRole('button', { name: /save interview/i }))
    expect(await screen.findByText('Could not save right now.')).toBeInTheDocument()
  })
})
