import { api } from '../services/api'
import type { ApiResponse } from '../types'

export interface Category {
  id: string
  name: string
  code: string
  parentId?: string
  description?: string
  depreciationMethod?: string
  defaultUsefulLife?: number
  icon?: string
  color?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CategoryTree extends Category {
  assetCount: number
  children: CategoryTree[]
}

export interface CategoryCreate {
  name: string
  code: string
  parentId?: string
  description?: string
  depreciationMethod?: string
  defaultUsefulLife?: number
  icon?: string
  color?: string
  isActive?: boolean
}

export interface CategoryUpdate {
  name?: string
  code?: string
  parentId?: string
  description?: string
  depreciationMethod?: string
  defaultUsefulLife?: number
  icon?: string
  color?: string
  isActive?: boolean
}

export const getCategories = async (params?: {
  parentId?: string
  includeInactive?: boolean
}): Promise<Category[]> => {
  return api.get<Category[]>('/v1/categories/', { params })
}

export const getCategoryTree = async (): Promise<CategoryTree[]> => {
  return api.get<CategoryTree[]>('/v1/categories/tree')
}

export const getCategory = async (id: string): Promise<Category> => {
  return api.get<Category>(`/v1/categories/${id}`)
}

export const createCategory = async (data: CategoryCreate): Promise<Category> => {
  return api.post<Category>('/v1/categories/', data)
}

export const updateCategory = async (id: string, data: CategoryUpdate): Promise<Category> => {
  return api.put<Category>(`/v1/categories/${id}`, data)
}

export const deleteCategory = async (id: string): Promise<void> => {
  return api.delete(`/v1/categories/${id}`)
}
