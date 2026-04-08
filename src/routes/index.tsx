import React, { Suspense } from 'react'
import { RouterProvider, createBrowserRouter, Navigate, RouteObject } from 'react-router-dom'
import { Spin } from 'antd'
import { routeConfig } from './routeConfig'
import { useAuthStore } from '../stores/authStore'
import AuthLayout from '../layouts/AuthLayout'

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token } = useAuthStore()
  const isValidToken = !!token

  if (!isAuthenticated || !isValidToken) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
  ...routeConfig.map((route): RouteObject => {
    if (route.element && typeof route.element === 'object' && 'type' in (route.element as object)) {
      const element = route.element as React.ReactElement
      if (route.path !== '/login' && route.path !== '/') {
        return {
          ...route,
          element: <PrivateRoute>{element}</PrivateRoute>,
        }
      }
    }
    return route
  }),
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])

const RouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

const AppRouter: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div
          style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Spin size="large" />
        </div>
      }
    >
      <RouterProvider router={router} />
    </Suspense>
  )
}

export default AppRouter
