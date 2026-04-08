import type { Asset, AssetFilters, PaginatedResponse, ApiResponse } from '../types'

const API_BASE = '/api/v1'

interface GetAssetsParams {
  page?: number
  pageSize?: number
  search?: string
  status?: string[]
  categoryId?: string
  locationId?: string
  assignedTo?: string
  purchaseDateFrom?: string
  purchaseDateTo?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export async function getAssets(params: GetAssetsParams = {}): Promise<PaginatedResponse<Asset>> {
  const queryParams = new URLSearchParams()
  
  if (params.page) queryParams.set('page', String(params.page))
  if (params.pageSize) queryParams.set('page_size', String(params.pageSize))
  if (params.search) queryParams.set('search', params.search)
  if (params.status?.length) queryParams.set('status', params.status.join(','))
  if (params.categoryId) queryParams.set('category_id', params.categoryId)
  if (params.locationId) queryParams.set('location_id', params.locationId)
  if (params.assignedTo) queryParams.set('assigned_to', params.assignedTo)
  if (params.purchaseDateFrom) queryParams.set('purchase_date_from', params.purchaseDateFrom)
  if (params.purchaseDateTo) queryParams.set('purchase_date_to', params.purchaseDateTo)
  if (params.sortBy) queryParams.set('sort_by', params.sortBy)
  if (params.sortOrder) queryParams.set('sort_order', params.sortOrder)

  const response = await fetch(`${API_BASE}/assets/?${queryParams.toString()}`)
  if (!response.ok) {
    throw new Error('Failed to fetch assets')
  }
  return response.json()
}

export async function getAsset(id: string): Promise<ApiResponse<Asset>> {
  const response = await fetch(`${API_BASE}/assets/${id}`)
  if (!response.ok) {
    throw new Error('Failed to fetch asset')
  }
  return response.json()
}

export async function createAsset(data: Partial<Asset>): Promise<ApiResponse<Asset>> {
  const response = await fetch(`${API_BASE}/assets/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error('Failed to create asset')
  }
  return response.json()
}

export async function updateAsset(id: string, data: Partial<Asset>): Promise<ApiResponse<Asset>> {
  const response = await fetch(`${API_BASE}/assets/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error('Failed to update asset')
  }
  return response.json()
}

export async function deleteAsset(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/assets/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    throw new Error('Failed to delete asset')
  }
}

export async function bulkCreateAssets(data: Partial<Asset>[]): Promise<ApiResponse<Asset[]>> {
  const response = await fetch(`${API_BASE}/assets/bulk`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ assets: data }),
  })
  if (!response.ok) {
    throw new Error('Failed to bulk create assets')
  }
  return response.json()
}

export async function exportAssets(filters: AssetFilters = {}): Promise<Blob> {
  const queryParams = new URLSearchParams()
  
  if (filters.search) queryParams.set('search', filters.search)
  if (filters.status?.length) queryParams.set('status', filters.status.join(','))
  if (filters.categoryId) queryParams.set('category_id', filters.categoryId)
  if (filters.locationId) queryParams.set('location_id', filters.locationId)

  const response = await fetch(`${API_BASE}/assets/export?${queryParams.toString()}`)
  if (!response.ok) {
    throw new Error('Failed to export assets')
  }
  return response.blob()
}
