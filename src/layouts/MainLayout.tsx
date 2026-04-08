import React, { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Badge,
  Input,
  Button,
  Space,
  theme,
} from 'antd'
import type { MenuProps } from 'antd'
import {
  DashboardOutlined,
  AssetOutlined,
  TeamOutlined,
  BarChartOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  SearchOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useLayoutStore } from '../stores/layoutStore'
import { useAuthStore } from '../stores/authStore'
import NotificationPanel from '../assets/components/common/NotificationPanel'

const { Header, Sider, Content } = Layout

const MainLayout: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = theme.useToken()
  const {
    siderCollapsed,
    selectedKeys,
    openKeys,
    toggleSider,
    setSelectedKeys,
    setOpenKeys,
  } = useLayoutStore()
  const { user, logout } = useAuthStore()
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: 'assets-group',
      icon: <AssetOutlined />,
      label: '资产管理',
      children: [
        {
          key: '/assets',
          label: '全部资产',
          onClick: () => navigate('/assets'),
        },
        {
          key: '/assets/new',
          label: '新建资产',
          onClick: () => navigate('/assets/new'),
        },
        {
          key: '/categories',
          label: '分类管理',
          onClick: () => navigate('/categories'),
        },
        {
          key: '/locations',
          label: '位置管理',
          onClick: () => navigate('/locations'),
        },
      ],
    },
    {
      key: '/users',
      icon: <TeamOutlined />,
      label: '用户管理',
      onClick: () => navigate('/users'),
    },
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: '报表中心',
      onClick: () => navigate('/reports'),
    },
  ]

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        logout()
        navigate('/login')
      },
    },
  ]

  const getSelectedKeys = () => {
    const path = location.pathname
    if (path.startsWith('/assets/') && !['/assets/new'].includes(path)) {
      return ['/assets']
    }
    if (path === '/assets/new') return ['/assets/new']
    return [path]
  }

  const getOpenKeys = () => {
    if (location.pathname.startsWith('/assets')) {
      return ['assets-group']
    }
    return []
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={siderCollapsed}
        theme="dark"
        width={220}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: siderCollapsed ? 'center' : 'flex-start',
            padding: siderCollapsed ? 0 : '0 16px',
            borderBottom: `1px solid ${token.colorBgElevated}`,
          }}
        >
          {siderCollapsed ? (
            <AssetOutlined style={{ fontSize: 24, color: token.colorPrimary }} />
          ) : (
            <span style={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>
              AssetManager
            </span>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          onClick={({ key }) => {
            if (!key.includes('group')) {
              setSelectedKeys([key])
            }
          }}
          onOpenChange={(keys) => setOpenKeys(keys as string[])}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 16px',
            background: token.colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Space>
            <Button
              type="text"
              icon={siderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleSider}
            />
            <Input
              placeholder="全局搜索资产、用户、分类..."
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              allowClear
            />
          </Space>
          <Space size="middle">
            <Badge count={5} size="small">
              <Button
                type="text"
                icon={<BellOutlined />}
                onClick={() => setNotificationsOpen(true)}
              />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar
                  src={user?.avatar}
                  icon={<UserOutlined />}
                  style={{ backgroundColor: token.colorPrimary }}
                />
                <span>{user?.name || 'Admin'}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: 16,
            padding: 24,
            background: token.colorBgContainer,
            borderRadius: token.borderRadiusLG,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
      <NotificationPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </Layout>
  )
}

export default MainLayout
