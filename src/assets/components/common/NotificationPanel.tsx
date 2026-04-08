import React from 'react'
import { Drawer, List, Avatar, Tag, Space, Typography, Empty, Button } from 'antd'
import { BellOutlined, CheckCircleOutlined, WarningOutlined, InfoCircleOutlined } from '@ant-design/icons'
import type { Notification } from '../../../types'

const { Text } = Typography

interface NotificationPanelProps {
  open: boolean
  onClose: () => void
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'warning',
    title: '维保到期提醒',
    message: '服务器机房空调维护将于3天后到期',
    link: '/assets/201',
    read: false,
    createdAt: '2024-01-15 14:30',
  },
  {
    id: '2',
    type: 'success',
    title: '资产分配成功',
    message: 'ThinkPad X1 Carbon 已分配给 张三',
    read: false,
    createdAt: '2024-01-15 10:20',
  },
  {
    id: '3',
    type: 'info',
    title: '新用户注册',
    message: '李明 已注册成为平台用户',
    read: true,
    createdAt: '2024-01-14 16:45',
  },
]

const typeIconMap = {
  info: <InfoCircleOutlined style={{ color: '#1890ff' }} />,
  success: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  warning: <WarningOutlined style={{ color: '#faad14' }} />,
  error: <InfoCircleOutlined style={{ color: '#ff4d4f' }} />,
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ open, onClose }) => {
  return (
    <Drawer
      title="通知中心"
      placement="right"
      onClose={onClose}
      open={open}
      width={380}
      footer={
        <div style={{ textAlign: 'center' }}>
          <Button type="link">全部标记为已读</Button>
        </div>
      }
    >
      {mockNotifications.length === 0 ? (
        <Empty description="暂无通知" />
      ) : (
        <List
          dataSource={mockNotifications}
          renderItem={(item) => (
            <List.Item
              style={{
                background: item.read ? 'transparent' : '#f0f5ff',
                padding: '12px 0',
                cursor: 'pointer',
              }}
            >
              <Space direction="vertical" size={4} style={{ width: '100%' }}>
                <Space>
                  {typeIconMap[item.type]}
                  <Text strong={!item.read}>{item.title}</Text>
                  {!item.read && <Tag color="blue">新</Tag>}
                </Space>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {item.message}
                </Text>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {item.createdAt}
                </Text>
              </Space>
            </List.Item>
          )}
        />
      )}
    </Drawer>
  )
}

export default NotificationPanel
