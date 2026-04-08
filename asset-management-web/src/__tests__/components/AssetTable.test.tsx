import React from 'react'
import { render, screen, fireEvent, waitFor } from '@/test/utils'
import { AssetTable } from '@/components/AssetTable'
import { assets } from '@/mocks/data/assets'

describe('AssetTable', () => {
  const mockOnSelectionChange = vi.fn()
  const mockOnPageChange = vi.fn()
  const mockOnSort = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  const defaultProps = {
    data: assets,
    loading: false,
    pagination: { page: 1, pageSize: 10, total: assets.length },
    onSelectionChange: mockOnSelectionChange,
    onPageChange: mockOnPageChange,
    onSort: mockOnSort,
  }

  it('should render table headers correctly', () => {
    render(<AssetTable {...defaultProps} />)
    expect(screen.getByText('Asset Code')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Category')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
  })

  it('should render asset data correctly', () => {
    render(<AssetTable {...defaultProps} />)
    expect(screen.getByText('Dell Laptop XPS 15')).toBeInTheDocument()
    expect(screen.getByText('AST-001')).toBeInTheDocument()
  })

  it('should show loading skeleton', () => {
    render(<AssetTable {...defaultProps} loading />)
    expect(screen.getByTestId('table-loading-skeleton')).toBeInTheDocument()
  })

  it('should show empty state', () => {
    render(<AssetTable {...defaultProps} data={[]} />)
    expect(screen.getByText(/no assets found/i)).toBeInTheDocument()
  })

  it('should call onPageChange when pagination changes', () => {
    render(<AssetTable {...defaultProps} />)
    const nextButton = screen.getByRole('button', { name: /next/i })
    fireEvent.click(nextButton)
    expect(mockOnPageChange).toHaveBeenCalledWith(2)
  })

  it('should call onSort when column header is clicked', () => {
    render(<AssetTable {...defaultProps} />)
    fireEvent.click(screen.getByText('Name'))
    expect(mockOnSort).toHaveBeenCalledWith('name', 'asc')
  })

  it('should toggle sort direction on second click', () => {
    render(<AssetTable {...defaultProps} />)
    fireEvent.click(screen.getByText('Name'))
    fireEvent.click(screen.getByText('Name'))
    expect(mockOnSort).toHaveBeenCalledWith('name', 'desc')
  })

  it('should render status badges with correct colors', () => {
    render(<AssetTable {...defaultProps} />)
    const inUseBadge = screen.getByText('In Use')
    const availableBadge = screen.getByText('Available')
    const maintenanceBadge = screen.getByText('Maintenance')
    
    expect(inUseBadge).toHaveClass(/status-in-use/)
    expect(availableBadge).toHaveClass(/status-available/)
    expect(maintenanceBadge).toHaveClass(/status-maintenance/)
  })

  it('should call onSelectionChange when row is selected', () => {
    render(<AssetTable {...defaultProps} />)
    const checkbox = screen.getAllByRole('checkbox')[1]
    fireEvent.click(checkbox)
    expect(mockOnSelectionChange).toHaveBeenCalledWith(['1'])
  })

  it('should select all rows when header checkbox is clicked', () => {
    render(<AssetTable {...defaultProps} />)
    const headerCheckbox = screen.getByRole('checkbox', { name: /select all/i })
    fireEvent.click(headerCheckbox)
    expect(mockOnSelectionChange).toHaveBeenCalledWith(assets.map(a => a.id))
  })

  it('should filter data based on search term', () => {
    render(<AssetTable {...defaultProps} search="Dell" />)
    expect(screen.getByText('Dell Laptop XPS 15')).toBeInTheDocument()
    expect(screen.queryByText('MacBook Pro M3')).not.toBeInTheDocument()
  })

  it('should render pagination info', () => {
    render(<AssetTable {...defaultProps} />)
    expect(screen.getByText(/1 - 10 of 10/i)).toBeInTheDocument()
  })
})
