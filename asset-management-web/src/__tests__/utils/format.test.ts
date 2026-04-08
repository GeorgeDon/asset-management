import { describe, it, expect } from 'vitest'
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  truncateText,
  capitalize,
  debounce,
  throttle,
} from '@/utils/format'

describe('formatCurrency', () => {
  it('should format number as CNY currency', () => {
    expect(formatCurrency(1234)).toBe('¥1,234.00')
    expect(formatCurrency(1234567)).toBe('¥1,234,567.00')
  })

  it('should handle decimal values', () => {
    expect(formatCurrency(1234.567)).toBe('¥1,234.57')
    expect(formatCurrency(1000.99)).toBe('¥1,000.99')
  })

  it('should handle zero', () => {
    expect(formatCurrency(0)).toBe('¥0.00')
  })

  it('should handle negative values', () => {
    expect(formatCurrency(-1234)).toBe('-¥1,234.00')
  })

  it('should handle custom decimal places', () => {
    expect(formatCurrency(1234, { decimals: 0 })).toBe('¥1,234')
    expect(formatCurrency(1234, { decimals: 3 })).toBe('¥1,234.000')
  })
})

describe('formatDate', () => {
  it('should format date string', () => {
    expect(formatDate('2024-01-15')).toBe('Jan 15, 2024')
    expect(formatDate('2024-12-25')).toBe('Dec 25, 2024')
  })

  it('should format Date object', () => {
    expect(formatDate(new Date('2024-06-20'))).toBe('Jun 20, 2024')
  })

  it('should handle custom format', () => {
    expect(formatDate('2024-01-15', 'YYYY/MM/DD')).toBe('2024/01/15')
    expect(formatDate('2024-01-15', 'DD-MM-YYYY')).toBe('15-01-2024')
  })

  it('should return empty string for invalid date', () => {
    expect(formatDate('invalid')).toBe('')
  })
})

describe('formatNumber', () => {
  it('should format numbers with comma separators', () => {
    expect(formatNumber(1234)).toBe('1,234')
    expect(formatNumber(1234567)).toBe('1,234,567')
  })

  it('should handle decimal values', () => {
    expect(formatNumber(1234.56)).toBe('1,234.56')
  })

  it('should handle custom precision', () => {
    expect(formatNumber(1234.567, { precision: 1 })).toBe('1,234.6')
    expect(formatNumber(1234.567, { precision: 0 })).toBe('1,235')
  })
})

describe('formatPercent', () => {
  it('should format decimal as percentage', () => {
    expect(formatPercent(0.12)).toBe('12%')
    expect(formatPercent(0.5)).toBe('50%')
  })

  it('should handle whole numbers', () => {
    expect(formatPercent(12)).toBe('1,200%')
  })

  it('should handle negative values', () => {
    expect(formatPercent(-0.12)).toBe('-12%')
  })

  it('should handle custom precision', () => {
    expect(formatPercent(0.12345, { precision: 2 })).toBe('12.35%')
  })
})

describe('truncateText', () => {
  it('should truncate long text', () => {
    expect(truncateText('This is a very long text', 10)).toBe('This is a...')
  })

  it('should not truncate short text', () => {
    expect(truncateText('Short', 10)).toBe('Short')
  })

  it('should use custom ellipsis', () => {
    expect(truncateText('This is a very long text', 10, '>>>')).toBe('This is a>>>')
  })
})

describe('capitalize', () => {
  it('should capitalize first letter', () => {
    expect(capitalize('hello')).toBe('Hello')
    expect(capitalize('world')).toBe('World')
  })

  it('should handle already capitalized', () => {
    expect(capitalize('Hello')).toBe('Hello')
  })

  it('should handle empty string', () => {
    expect(capitalize('')).toBe('')
  })

  it('should handle single character', () => {
    expect(capitalize('a')).toBe('A')
  })
})

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should debounce function calls', () => {
    const fn = vi.fn()
    const debouncedFn = debounce(fn, 500)

    debouncedFn()
    debouncedFn()
    debouncedFn()

    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(500)

    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('throttle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should throttle function calls', () => {
    const fn = vi.fn()
    const throttledFn = throttle(fn, 500)

    throttledFn()
    throttledFn()
    throttledFn()

    expect(fn).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(500)

    throttledFn()
    throttledFn()

    expect(fn).toHaveBeenCalledTimes(2)
  })
})
