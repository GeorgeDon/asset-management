import type { ApiResponse, User } from '../types'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  user: User
  access_token: string
  refresh_token: string
  token_type: string
}

export interface RefreshRequest {
  refresh_token: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export const login = async (username: string, password: string): Promise<LoginResponse> => {
  const response = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Login failed')
  }

  const data: ApiResponse<LoginResponse> = await response.json()
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Login failed')
  }
  
  return data.data
}

export const refreshToken = async (refreshToken: string): Promise<TokenResponse> => {
  const response = await fetch('/api/v1/auth/refresh', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Token refresh failed')
  }

  const data: ApiResponse<TokenResponse> = await response.json()
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Token refresh failed')
  }
  
  return data.data
}

export const logout = async (token: string): Promise<void> => {
  const response = await fetch('/api/v1/auth/logout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Logout failed')
  }
}
