import React from 'react'
import { Typography, Space } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography

interface PageHeaderProps {
  title: string
  subtitle?: string
  showBack?: boolean
  backUrl?: string
  actions?: React.ReactNode
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  backUrl,
  actions,
}) => {
  const navigate = useNavigate()

  return (
    <div
      style={{
        marginBottom: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}
    >
      <Space direction="vertical" size={4}>
        <Space>
          {showBack && (
            <ArrowLeftOutlined
              style={{ cursor: 'pointer', marginRight: 8 }}
              onClick={() => (backUrl ? navigate(backUrl) : navigate(-1))}
            />
          )}
          <Title level={4} style={{ margin: 0 }}>
            {title}
          </Title>
        </Space>
        {subtitle && (
          <Text type="secondary">{subtitle}</Text>
        )}
      </Space>
      {actions && <div>{actions}</div>}
    </div>
  )
}

export default PageHeader
