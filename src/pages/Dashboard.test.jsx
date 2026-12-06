import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../test/renderWithProviders'
import Dashboard from './Dashboard'
import * as dashboardService from '../services/dashboardService'

vi.mock('../services/dashboardService')

const day = (date, planned, done) => ({ date, plannedMinutes: planned, completedMinutes: done, tasksTotal: planned ? 2 : 0, tasksCompleted: done ? 1 : 0 })

describe('Dashboard', () => {
  it('shows real figures from the API', async () => {
    dashboardService.getDashboard.mockResolvedValue({
      fullName: 'Asha Rao', totalInterviews: 3, upcomingInterviewCount: 2, completedTasks: 12, pendingTasks: 8, missedTasks: 1,
      preparationPercent: 60, currentStreak: 4,
      nextInterview: { id: 9, companyName: 'Acme', jobRole: 'Java Developer', interviewAt: '2030-05-01T10:30:00', type: 'TECHNICAL', daysLeft: 3 },
      upcomingInterviews: [{ id: 9, companyName: 'Acme', jobRole: 'Java Developer', interviewAt: '2030-05-01T10:30:00', type: 'TECHNICAL', daysLeft: 3 }],
      today: day('2030-04-28', 120, 60),
      weekly: ['2030-04-22', '2030-04-23', '2030-04-24', '2030-04-25', '2030-04-26', '2030-04-27', '2030-04-28'].map((d) => day(d, 60, 30)),
      recentActivity: [{ kind: 'TASK_COMPLETED', title: 'Completed: Study: Collections', at: '2030-04-28T09:00:00Z' }],
    })
    renderWithProviders(<Dashboard />)
    expect(await screen.findByText('Welcome back, Asha')).toBeInTheDocument()
    expect(screen.getByText('In 3 days')).toBeInTheDocument()
    expect(screen.getByText('60%')).toBeInTheDocument()
    expect(screen.getByText('4 days')).toBeInTheDocument()
    expect(screen.getByText('Completed: Study: Collections')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: "Today's progress" })).toHaveAttribute('aria-valuenow', '50')
  })

  it('shows empty states when there is no data yet', async () => {
    dashboardService.getDashboard.mockResolvedValue({
      fullName: 'New User', totalInterviews: 0, upcomingInterviewCount: 0, completedTasks: 0, pendingTasks: 0, missedTasks: 0,
      preparationPercent: 0, currentStreak: 0, nextInterview: null, upcomingInterviews: [], today: day('2030-04-28', 0, 0),
      weekly: [day('2030-04-28', 0, 0)], recentActivity: [],
    })
    renderWithProviders(<Dashboard />)
    expect(await screen.findByText('No upcoming interviews')).toBeInTheDocument()
    expect(screen.getByText('No tasks scheduled for today.')).toBeInTheDocument()
  })

  it('shows an error state with a retry button when loading fails', async () => {
    dashboardService.getDashboard.mockRejectedValue({ response: { data: { message: 'Server exploded' } } })
    renderWithProviders(<Dashboard />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Server exploded')
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })
})
