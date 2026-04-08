import React from 'react'
import { render, screen } from '@/test/utils'
import { StatCard } from '@/components/StatCard'

describe('StatCard', () => {
  const defaultProps = {
    title: 'Total Assets',
    value: 1268,
    icon: 'laptop',
    trend: { value: 12, isPositive: true },
  }

  it('should render title correctly', () => {
    render(<StatCard {...defaultProps} />)
    expect(screen.getByText('Total Assets')).toBeInTheDocument()
  })

  it('should render value correctly', () => {
    render(<StatCard {...defaultProps} />)
    expect(screen.getByText('1,268')).toBeInTheDocument()
  })

  it('should render positive trend correctly', () => {
    render(<StatCard {...defaultProps} />)
    const trendElement = screen.getByText(/12%/i)
    expect(trendElement).toBeInTheDocument()
  })

  it('should render negative trend correctly', () => {
    render(<StatCard {...defaultProps} trend={{ value: 5, isPositive: false }} />)
    expect(screen.getByText(/-5%/i)).toBeInTheDocument()
  })

  it('should render custom suffix', () => {
    render(<StatCard {...defaultProps} suffix="+" />)
    expect(screen.getByText('1,268+')).toBeInTheDocument()
  })

  it('should render loading state', () => {
    render(<StatCard {...defaultProps} loading />)
    expect(screen.getByTestId('stat-card-skeleton')).toBeInTheDocument()
  })

  it('should render error state', () => {
    render(<StatCard {...defaultProps} error="Failed to load" />)
    expect(screen.getByText('Failed to load')).toBeInTheDocument()
  })

  it('should format large numbers with comma', () => {
    render(<StatCard {...defaultProps} value={1234567} />)
    expect(screen.getByText('1,234,567')).toBeInTheDocument()
  })

  it('should handle currency formatting', () => {
    render(<StatCard {...defaultProps} value={45678900} format="currency" />)
    expect(screen.getByText(/456,789/)).toBeInTheDocument()
  })
})
