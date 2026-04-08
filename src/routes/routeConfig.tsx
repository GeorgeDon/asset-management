import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import AuthLayout from '../layouts/AuthLayout'

const LoginPage = lazy(() => import('../pages/LoginPage'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const AssetListPage = lazy(() => import('../pages/AssetListPage'))
const AssetDetailPage = lazy(() => import('../pages/AssetDetailPage'))
const AssetFormPage = lazy(() => import('../pages/AssetFormPage'))
const CategoryListPage = lazy(() => import('../pages/CategoryListPage'))
const LocationListPage = lazy(() => import('../pages/LocationListPage'))
const UserListPage = lazy(() => import('../pages/UserListPage'))
const ReportsPage = lazy(() => import('../pages/ReportsPage'))

export const routeConfig: RouteObject[] = [
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },
  {
    element: <MainLayout />,
    children: [
      {
        path: '/',
        index: true,
        element: <DashboardPage />,
      },
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
      {
        path: '/assets',
        element: <AssetListPage />,
      },
      {
        path: '/assets/new',
        element: <AssetFormPage mode="create" />,
      },
      {
        path: '/assets/:id',
        element: <AssetDetailPage />,
      },
      {
        path: '/assets/:id/edit',
        element: <AssetFormPage mode="edit" />,
      },
      {
        path: '/categories',
        element: <CategoryListPage />,
      },
      {
        path: '/locations',
        element: <LocationListPage />,
      },
      {
        path: '/users',
        element: <UserListPage />,
      },
      {
        path: '/reports',
        element: <ReportsPage />,
      },
    ],
  },
]

export const menuItems = [
  {
    key: 'dashboard',
    icon: 'Dashboard',
    label: '仪表盘',
    path: '/dashboard',
  },
  {
    key: 'assets',
    icon: 'Asset',
    label: '资产管理',
    path: '/assets',
    children: [
      {
        key: 'all-assets',
        label: '全部资产',
        path: '/assets',
      },
      {
        key: 'new-asset',
        label: '新建资产',
        path: '/assets/new',
      },
      {
        key: 'categories',
        label: '分类管理',
        path: '/categories',
      },
      {
        key: 'locations',
        label: '位置管理',
        path: '/locations',
      },
    ],
  },
  {
    key: 'users',
    icon: 'Team',
    label: '用户管理',
    path: '/users',
  },
  {
    key: 'reports',
    icon: 'BarChart',
    label: '报表中心',
    path: '/reports',
  },
]
