import React from 'react'
import { render, screen, fireEvent } from '@/test/utils'
import { BatchActionBar } from '@/components/BatchActionBar'

describe('BatchActionBar', () => {
  const mockOnDelete = vi.fn()
  const mockOnUpdate = vi.fn()
  const mockOnExport = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should not render when no items selected', () => {
    render(
      <BatchActionBar
        selectedCount={0}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    expect(screen.queryByText(/selected/i)).not.toBeInTheDocument()
  })

  it('should render selected count correctly', () => {
    render(
      <BatchActionBar
        selectedCount={5}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    expect(screen.getByText('5 selected')).toBeInTheDocument()
  })

  it('should call onDelete when delete button clicked', () => {
    render(
      <BatchActionBar
        selectedCount={3}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(mockOnDelete).toHaveBeenCalledTimes(1)
  })

  it('should call onUpdateStatus when update button clicked', () => {
    render(
      <BatchActionBar
        selectedCount={2}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /update status/i }))
    expect(mockOnUpdate).toHaveBeenCalledTimes(1)
  })

  it('should call onExport when export button clicked', () => {
    render(
      <BatchActionBar
        selectedCount={4}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /export/i }))
    expect(mockOnExport).toHaveBeenCalledTimes(1)
  })

  it('should show confirmation modal on delete', () => {
    render(
      <BatchActionBar
        selectedCount={3}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
  })

  it('should close modal when cancel is clicked', () => {
    render(
      <BatchActionBar
        selectedCount={3}
        onDelete={mockOnDelete}
        onUpdateStatus={mockOnUpdate}
        onExport={mockOnExport}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument()
  })
})
