import React from 'react'
import { render, screen, fireEvent, waitFor } from '@/test/utils'
import { LoginPage } from '@/pages/LoginPage'
import { server } from '@/mocks/browser'
import { http, HttpResponse } from 'msw'

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render login form', () => {
    render(<LoginPage />)
    expect(screen.getByPlaceholderText(/username/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('should show validation errors for empty fields', async () => {
    render(<LoginPage />)
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/username is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password is required/i)).toBeInTheDocument()
    })
  })

  it('should show validation error for invalid email format', async () => {
    render(<LoginPage />)
    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'invalid-email' },
    })
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument()
    })
  })

  it('should login successfully with valid credentials', async () => {
    render(<LoginPage />)
    
    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'admin' },
    })
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'admin123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/login success/i)).toBeInTheDocument()
    })
  })

  it('should show error message for invalid credentials', async () => {
    render(<LoginPage />)
    
    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'wronguser' },
    })
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'wrongpassword' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
    })
  })

  it('should show error for locked account', async () => {
    render(<LoginPage />)
    
    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'locked' },
    })
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'password' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/account is locked/i)).toBeInTheDocument()
    })
  })

  it('should show loading state during login', async () => {
    render(<LoginPage />)
    
    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'admin' },
    })
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'admin123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    expect(screen.getByTestId('login-button')).toBeDisabled()
  })

  it('should toggle password visibility', () => {
    render(<LoginPage />)
    const passwordInput = screen.getByPlaceholderText(/password/i)
    expect(passwordInput).toHaveAttribute('type', 'password')
    
    fireEvent.click(screen.getByRole('button', { name: /show password/i }))
    expect(passwordInput).toHaveAttribute('type', 'text')
  })

  it('should handle network error', async () => {
    server.use(
      http.post('/api/v1/auth/login', () => {
        return new HttpResponse(null, { status: 503 })
      })
    )
    
    render(<LoginPage />)
    
    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'admin' },
    })
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'admin123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/service unavailable/i)).toBeInTheDocument()
    })
  })
})
