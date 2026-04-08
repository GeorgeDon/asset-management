import { useAuthStore } from '../stores/authStore'
import type { User } from '../types'

interface Permission {
  action: string
  resource: string
}

const rolePermissions: Record<string, Permission[]> = {
  admin: [
    { action: '*', resource: '*' },
  ],
  manager: [
    { action: 'read', resource: 'assets' },
    { action: 'create', resource: 'assets' },
    { action: 'update', resource: 'assets' },
    { action: 'delete', resource: 'assets' },
    { action: 'read', resource: 'categories' },
    { action: 'create', resource: 'categories' },
    { action: 'update', resource: 'categories' },
    { action: 'read', resource: 'locations' },
    { action: 'create', resource: 'locations' },
    { action: 'update', resource: 'locations' },
    { action: 'read', resource: 'reports' },
    { action: 'read', resource: 'users' },
  ],
  user: [
    { action: 'read', resource: 'assets' },
    { action: 'create', resource: 'assets' },
    { action: 'update', resource: 'assets' },
    { action: 'read', resource: 'reports' },
  ],
  viewer: [
    { action: 'read', resource: 'assets' },
    { action: 'read', resource: 'reports' },
  ],
}

export const usePermission = (action: string, resource: string): boolean => {
  const { user } = useAuthStore()

  if (!user) return false

  const permissions = rolePermissions[user.role] || []

  return permissions.some(
    (p) =>
      (p.action === '*' || p.action === action) &&
      (p.resource === '*' || p.resource === resource)
  )
}

export const useHasPermission = (permission: Permission): boolean => {
  return usePermission(permission.action, permission.resource)
}

export const RequirePermission: React.FC<{
  action: string
  resource: string
  children: React.ReactNode
}> = ({ action, resource, children }) => {
  const hasPermission = usePermission(action, resource)

  if (!hasPermission) return null

  return <>{children}</>
}
