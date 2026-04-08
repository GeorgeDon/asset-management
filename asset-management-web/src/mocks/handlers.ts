import { http, HttpResponse } from 'msw'
import { assets } from './data/assets'
import { users, currentUser } from './data/users'
import { categories } from './data/categories'

const API_BASE = '/api/v1'

export const handlers = [
  http.get(`${API_BASE}/assets`, ({ request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
    const status = url.searchParams.get('status')
    const category = url.searchParams.get('category')
    const search = url.searchParams.get('search')

    let filtered = [...assets]

    if (status) {
      filtered = filtered.filter((a) => a.status === status)
    }
    if (category) {
      filtered = filtered.filter((a) => a.categoryId === category)
    }
    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(
        (a) =>
          a.name.toLowerCase().includes(searchLower) ||
          a.assetCode.toLowerCase().includes(searchLower)
      )
    }

    const total = filtered.length
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const paginatedData = filtered.slice(start, end)

    return HttpResponse.json({
      data: paginatedData,
      total,
      page,
      pageSize,
    })
  }),

  http.get(`${API_BASE}/assets/:id`, ({ params }) => {
    const asset = assets.find((a) => a.id === params.id)
    if (!asset) {
      return new HttpResponse(null, { status: 404 })
    }
    return HttpResponse.json(asset)
  }),

  http.post(`${API_BASE}/assets`, async ({ request }) => {
    const body = await request.json()
    const newAsset = {
      id: `asset-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    return HttpResponse.json(newAsset, { status: 201 })
  }),

  http.put(`${API_BASE}/assets/:id`, async ({ params, request }) => {
    const body = await request.json()
    return HttpResponse.json({
      id: params.id,
      ...body,
      updatedAt: new Date().toISOString(),
    })
  }),

  http.delete(`${API_BASE}/assets/:id`, () => {
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(`${API_BASE}/assets/batch-delete`, async ({ request }) => {
    const { ids } = await request.json()
    return HttpResponse.json({ success: true, deletedCount: ids.length })
  }),

  http.post(`${API_BASE}/assets/batch-update`, async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({ success: true, ...body })
  }),

  http.get(`${API_BASE}/users`, () => {
    return HttpResponse.json({ data: users, total: users.length })
  }),

  http.get(`${API_BASE}/users/:id`, ({ params }) => {
    const user = users.find((u) => u.id === params.id)
    if (!user) {
      return new HttpResponse(null, { status: 404 })
    }
    return HttpResponse.json(user)
  }),

  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    const body = await request.json()
    const { username, password } = body

    if (username === 'admin' && password === 'admin123') {
      return HttpResponse.json({
        token: 'mock-jwt-token',
        user: currentUser,
      })
    }

    if (username === 'locked' && password === 'password') {
      return new HttpResponse(
        JSON.stringify({ message: 'Account is locked' }),
        { status: 403 }
      )
    }

    return new HttpResponse(
      JSON.stringify({ message: 'Invalid credentials' }),
      { status: 401 }
    )
  }),

  http.post(`${API_BASE}/auth/logout`, () => {
    return HttpResponse.json({ success: true })
  }),

  http.get(`${API_BASE}/auth/current-user`, () => {
    return HttpResponse.json(currentUser)
  }),

  http.get(`${API_BASE}/categories`, () => {
    return HttpResponse.json({ data: categories, total: categories.length })
  }),

  http.get(`${API_BASE}/categories/:id`, ({ params }) => {
    const category = categories.find((c) => c.id === params.id)
    if (!category) {
      return new HttpResponse(null, { status: 404 })
    }
    return HttpResponse.json(category)
  }),

  http.get(`${API_BASE}/statistics/dashboard`, () => {
    return HttpResponse.json({
      totalAssets: 1268,
      totalValue: 45678900,
      availableAssets: 892,
      inUseAssets: 324,
      maintenanceAssets: 42,
      retiredAssets: 10,
      recentActivities: [
        { id: '1', action: 'Created', asset: 'Dell Laptop X1', user: 'Admin', timestamp: '2024-01-15T10:30:00Z' },
        { id: '2', action: 'Updated', asset: 'MacBook Pro M3', user: 'Admin', timestamp: '2024-01-15T09:15:00Z' },
        { id: '3', action: 'Deleted', asset: 'Old Monitor', user: 'Admin', timestamp: '2024-01-14T16:45:00Z' },
      ],
      categoryDistribution: categories.map((c) => ({
        category: c.name,
        count: assets.filter((a) => a.categoryId === c.id).length,
      })),
      monthlyTrend: [
        { month: 'Jan', count: 120 },
        { month: 'Feb', count: 145 },
        { month: 'Mar', count: 132 },
        { month: 'Apr', count: 168 },
        { month: 'May', count: 189 },
        { month: 'Jun', count: 201 },
      ],
    })
  }),
]
