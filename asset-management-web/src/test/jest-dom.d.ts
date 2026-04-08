import '@testing-library/jest-dom'

declare global {
  namespace Vi {
    interface Assertion<T = any> {
      toBeInTheDocument(): T
      toHaveTextContent(text: string | RegExp): T
      toHaveValue(value: string | number | string[]): T
      toHaveAttribute(attr: string, value?: string): T
      toHaveClass(...classes: string[]): T
      toHaveStyle(css: Record<string, string | number>): T
      toBeDisabled(): T
      toBeEnabled(): T
      toBeVisible(): T
      toBeChecked(): T
      toHaveFocus(): T
    }
  }
}

export {}
