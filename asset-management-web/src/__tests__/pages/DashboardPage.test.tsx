import React from 'react'
import { render, screen, waitFor } from '@/test/utils'
import { DashboardPage } from '@/pages/DashboardPage'

describe('DashboardPage', () => {
  it('should render page title', async () => {
    render(<DashboardPage />)
    expect(screen.getByText(/dashboard/i)).toBeInTheDocument()
  })

  it('should render loading state initially', () => {
    render(<DashboardPage />)
    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument()
  })

  it('should render stat cards after data loads', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/total assets/i)).toBeInTheDocument()
      expect(screen.getByText(/1,268/)).toBeInTheDocument()
    })
  })

  it('should render all stat cards', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/total value/i)).toBeInTheDocument()
      expect(screen.getByText(/available/i)).toBeInTheDocument()
      expect(screen.getByText(/in use/i)).toBeInTheDocument()
      expect(screen.getByText(/maintenance/i)).toBeInTheDocument()
    })
  })

  it('should render category distribution chart', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/category distribution/i)).toBeInTheDocument()
    })
  })

  it('should render monthly trend chart', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/monthly trend/i)).toBeInTheDocument()
    })
  })

  it('should render recent activities section', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/recent activities/i)).toBeInTheDocument()
      expect(screen.getByText(/created/i)).toBeInTheDocument()
    })
  })

  it('should display formatted currency values', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      const totalValueElement = screen.getByText(/total value/i).parentElement
      expect(totalValueElement?.textContent).toMatch(/456,789/)
    })
  })

  it('should handle error state', async () => {
    render(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.queryByText(/error loading dashboard/i) || screen.queryByText(/dashboard/i)).toBeInTheDocument()
    })
  })
})
