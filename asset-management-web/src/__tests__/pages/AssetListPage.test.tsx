import React from 'react'
import { render, screen, fireEvent, waitFor } from '@/test/utils'
import { AssetListPage } from '@/pages/AssetListPage'
import { server } from '@/mocks/browser'
import { http, HttpResponse } from 'msw'

describe('AssetListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render page title', () => {
    render(<AssetListPage />)
    expect(screen.getByText(/asset management/i)).toBeInTheDocument()
  })

  it('should render search input', () => {
    render(<AssetListPage />)
    expect(screen.getByPlaceholderText(/search assets/i)).toBeInTheDocument()
  })

  it('should render filter dropdowns', () => {
    render(<AssetListPage />)
    expect(screen.getByText(/status/i)).toBeInTheDocument()
    expect(screen.getByText(/category/i)).toBeInTheDocument()
  })

  it('should render add asset button', () => {
    render(<AssetListPage />)
    expect(screen.getByRole('button', { name: /add asset/i })).toBeInTheDocument()
  })

  it('should show loading state', () => {
    render(<AssetListPage />)
    expect(screen.getByTestId('asset-list-skeleton')).toBeInTheDocument()
  })

  it('should render asset table after data loads', async () => {
    render(<AssetListPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Dell Laptop XPS 15')).toBeInTheDocument()
    })
  })

  it('should filter by search term', async () => {
    render(<AssetListPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Dell Laptop XPS 15')).toBeInTheDocument()
    })
    
    fireEvent.change(screen.getByPlaceholderText(/search assets/i), {
      target: { value: 'MacBook' },
    })
    
    await waitFor(() => {
      expect(screen.getByText('MacBook Pro M3')).toBeInTheDocument()
      expect(screen.queryByText('Dell Laptop XPS 15')).not.toBeInTheDocument()
    })
  })

  it('should filter by status', async () => {
    render(<AssetListPage />)
    
    await waitFor(() => {
      fireEvent.click(screen.getByText('Status'))
    })
    
    fireEvent.click(screen.getByText('Available'))
    
    await waitFor(() => {
      const availableBadge = screen.getByText('Available')
      expect(availableBadge).toBeInTheDocument()
    })
  })

  it('should open add asset modal', async () => {
    render(<AssetListPage />)
    
    fireEvent.click(screen.getByRole('button', { name: /add asset/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/create new asset/i)).toBeInTheDocument()
    })
  })

  it('should handle pagination', async () => {
    render(<AssetListPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Dell Laptop XPS 15')).toBeInTheDocument()
    })
    
    const nextButton = screen.getByRole('button', { name: /next/i })
    fireEvent.click(nextButton)
    
    await waitFor(() => {
      expect(screen.getByText('1 - 10 of 10')).toBeInTheDocument()
    })
  })

  it('should handle API error', async () => {
    server.use(
      http.get('/api/v1/assets', () => {
        return new HttpResponse(null, { status: 500 })
      })
    )
    
    render(<AssetListPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/failed to load assets/i)).toBeInTheDocument()
    })
  })
})
