export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  phone?: string
  role: 'admin' | 'manager' | 'user' | 'viewer'
  department?: string
  status: 'active' | 'inactive'
  lastLogin?: string
  createdAt: string
  updatedAt: string
}

export interface Asset {
  id: string
  code: string
  name: string
  type: 'equipment' | 'furniture' | 'vehicle' | 'electronics' | 'software' | 'other'
  categoryId: string
  categoryName?: string
  serialNumber?: string
  brand?: string
  model?: string
  description?: string
  images?: string[]
  status: 'active' | 'in_storage' | 'maintenance' | 'retired' | 'lost'
  purchasePrice?: number
  purchaseDate?: string
  supplier?: string
  warrantyExpiry?: string
  depreciationMethod?: 'straight_line' | 'declining' | 'units_of_production'
  currentValue?: number
  locationId: string
  locationName?: string
  building?: string
  floor?: string
  room?: string
  assignedTo?: string
  assignedToName?: string
  assignedToAvatar?: string
  assignmentDate?: string
  expectedReturnDate?: string
  createdAt: string
  updatedAt: string
}

export interface AssetFilters {
  search?: string
  type?: string[]
  status?: string[]
  categoryId?: string
  locationId?: string
  assignedTo?: string
  dateRange?: [string, string]
}

export interface Category {
  id: string
  name: string
  code: string
  parentId?: string
  description?: string
  icon?: string
  assetCount: number
  children?: Category[]
  createdAt: string
  updatedAt: string
}

export interface Location {
  id: string
  name: string
  code: string
  parentId?: string
  address?: string
  latitude?: number
  longitude?: number
  description?: string
  assetCount: number
  children?: Location[]
  createdAt: string
  updatedAt: string
}

export interface Assignment {
  id: string
  assetId: string
  assetName: string
  assignedTo: string
  assignedToName: string
  assignedToAvatar?: string
  assignedBy: string
  assignedByName: string
  assignmentDate: string
  expectedReturnDate?: string
  actualReturnDate?: string
  status: 'active' | 'returned' | 'overdue'
  notes?: string
}

export interface MaintenanceRecord {
  id: string
  assetId: string
  assetName: string
  type: 'preventive' | 'corrective' | 'inspection' | 'upgrade'
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  description: string
  cost?: number
  technician?: string
  scheduledDate: string
  completedDate?: string
  createdAt: string
  updatedAt: string
}

export interface ChangeLog {
  id: string
  entityType: 'asset' | 'category' | 'location' | 'user'
  entityId: string
  entityName: string
  field: string
  oldValue?: string
  newValue?: string
  changedBy: string
  changedByName: string
  changedAt: string
}

export interface Notification {
  id: string
  type: 'info' | 'warning' | 'success' | 'error'
  title: string
  message: string
  link?: string
  read: boolean
  createdAt: string
}

export interface DashboardStats {
  totalAssets: number
  totalValue: number
  activeAssets: number
  inStorageAssets: number
  underMaintenance: number
  retiredAssets: number
  assignedAssets: number
  unassignedAssets: number
}

export interface DashboardChartData {
  statusDistribution: { status: string; count: number }[]
  categoryDistribution: { category: string; count: number; value: number }[]
  trendData: { date: string; count: number; value: number }[]
}

export interface RecentOperation {
  id: string
  type: 'create' | 'update' | 'delete' | 'assign' | 'return' | 'maintenance'
  description: string
  userId: string
  userName: string
  userAvatar?: string
  entityType: string
  entityId: string
  entityName: string
  createdAt: string
}

export interface PendingTask {
  id: string
  type: 'maintenance' | 'return' | 'approval' | 'warranty'
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  relatedAssetId?: string
  relatedAssetName?: string
  createdAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  errors?: Record<string, string[]>
}
