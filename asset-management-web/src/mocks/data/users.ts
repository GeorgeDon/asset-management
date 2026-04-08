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

export const users: User[] = [
  {
    id: 'user-1',
    username: 'admin',
    email: 'admin@example.com',
    name: 'System Admin',
    role: 'admin',
    department: 'IT',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    createdAt: '2022-01-01T00:00:00Z',
  },
  {
    id: 'user-2',
    username: 'manager',
    email: 'manager@example.com',
    name: 'Project Manager',
    role: 'manager',
    department: 'Project Management',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=manager',
    createdAt: '2022-03-15T00:00:00Z',
  },
  {
    id: 'user-3',
    username: 'user1',
    email: 'user1@example.com',
    name: 'John Developer',
    role: 'user',
    department: 'Development',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user1',
    createdAt: '2022-06-01T00:00:00Z',
  },
  {
    id: 'user-4',
    username: 'locked',
    email: 'locked@example.com',
    name: 'Locked User',
    role: 'user',
    department: 'External',
    createdAt: '2023-01-01T00:00:00Z',
  },
]

export const currentUser: User = users[0]
