import { renderHook, waitFor } from '@/test/utils'
import { usePermission } from '@/hooks/usePermission'
import { server } from '@/mocks/browser'
import { http, HttpResponse } from 'msw'

describe('usePermission', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return true for admin user with admin permission', async () => {
    const { result } = renderHook(() => usePermission('admin'))
    
    await waitFor(() => {
      expect(result.current).toBe(true)
    })
  })

  it('should return false for regular user with admin permission', async () => {
    server.use(
      http.get('/api/v1/auth/current-user', () => {
        return HttpResponse.json({
          id: 'user-3',
          username: 'user1',
          role: 'user',
        })
      })
    )
    
    const { result } = renderHook(() => usePermission('admin'))
    
    await waitFor(() => {
      expect(result.current).toBe(false)
    })
  })

  it('should return true for manager with view permission', async () => {
    server.use(
      http.get('/api/v1/auth/current-user', () => {
        return HttpResponse.json({
          id: 'user-2',
          username: 'manager',
          role: 'manager',
        })
      })
    )
    
    const { result } = renderHook(() => usePermission('view'))
    
    await waitFor(() => {
      expect(result.current).toBe(true)
    })
  })

  it('should return false for user without create permission', async () => {
    server.use(
      http.get('/api/v1/auth/current-user', () => {
        return HttpResponse.json({
          id: 'user-3',
          username: 'user1',
          role: 'user',
        })
      })
    )
    
    const { result } = renderHook(() => usePermission('create'))
    
    await waitFor(() => {
      expect(result.current).toBe(false)
    })
  })

  it('should handle loading state', () => {
    const { result } = renderHook(() => usePermission('admin'))
    expect(result.current).toBeUndefined()
  })

  it('should return false on error', async () => {
    server.use(
      http.get('/api/v1/auth/current-user', () => {
        return new HttpResponse(null, { status: 401 })
      })
    )
    
    const { result } = renderHook(() => usePermission('admin'))
    
    await waitFor(() => {
      expect(result.current).toBe(false)
    })
  })

  it('should support multiple permissions check', async () => {
    const { result } = renderHook(() => usePermission(['admin', 'create']))
    
    await waitFor(() => {
      expect(result.current).toBe(true)
    })
  })
})
