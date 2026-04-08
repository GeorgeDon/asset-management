import { useQuery } from '@tanstack/react-query'
import { axiosInstance } from '@/api'
import { useAuthStore } from '@/store/auth'

type Permission = 'create' | 'read' | 'update' | 'delete' | 'admin' | 'view'

const permissionMatrix: Record<string, Permission[]> = {
  admin: ['create', 'read', 'update', 'delete', 'admin', 'view'],
  manager: ['create', 'read', 'update', 'view'],
  user: ['read', 'view'],
}

export const usePermission = (requiredPermission: Permission | Permission[]) => {
  const user = useAuthStore((state) => state.user)

  return user ? permissionMatrix[user.role]?.includes(requiredPermission as Permission) ?? false : false
}
