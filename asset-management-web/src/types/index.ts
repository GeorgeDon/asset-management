export interface Asset {
  id: string
  assetCode: string
  name: string
  categoryId: string
  status: 'available' | 'in-use' | 'maintenance' | 'retired'
  purchaseDate: string
  purchasePrice: number
  currentValue: number
  location: string
  assignedTo?: string
  description?: string
  serialNumber?: string
  manufacturer?: string
  model?: string
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  username: string
  email: string
  name: string
  role: 'admin' | 'manager' | 'user'
  department: string
  avatar?: string
  createdAt: string
}

export interface Category {
  id: string
  name: string
  code: string
  description?: string
  parentId?: string
  assetCount?: number
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
}

export interface ApiResponse<T> {
  data: T
  total: number
  page: number
  pageSize: number
}
