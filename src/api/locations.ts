import { api } from '../services/api'

export interface Location {
  id: string
  name: string
  code: string
  parentId?: string
  locationType: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  country: string
  latitude?: number
  longitude?: number
  capacity?: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface LocationTree extends Location {
  assetCount: number
  children: LocationTree[]
}

export interface LocationCreate {
  name: string
  code: string
  parentId?: string
  locationType: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  country?: string
  latitude?: number
  longitude?: number
  capacity?: number
  isActive?: boolean
}

export interface LocationUpdate {
  name?: string
  code?: string
  parentId?: string
  locationType?: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  postalCode?: string
  country?: string
  latitude?: number
  longitude?: number
  capacity?: number
  isActive?: boolean
}

export const getLocations = async (params?: {
  parentId?: string
  includeInactive?: boolean
}): Promise<Location[]> => {
  return api.get<Location[]>('/v1/locations/', { params })
}

export const getLocationTree = async (): Promise<LocationTree[]> => {
  return api.get<LocationTree[]>('/v1/locations/tree')
}

export const getLocation = async (id: string): Promise<Location> => {
  return api.get<Location>(`/v1/locations/${id}`)
}

export const createLocation = async (data: LocationCreate): Promise<Location> => {
  return api.post<Location>('/v1/locations/', data)
}

export const updateLocation = async (id: string, data: LocationUpdate): Promise<Location> => {
  return api.put<Location>(`/v1/locations/${id}`, data)
}

export const deleteLocation = async (id: string): Promise<void> => {
  return api.delete(`/v1/locations/${id}`)
}
