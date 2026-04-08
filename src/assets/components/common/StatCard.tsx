import React from 'react'
import { Card, Statistic, Space } from 'antd'
import { RiseOutlined, FallOutlined } from '@ant-design/icons'

interface StatCardProps {
  title: string
  value: number | string
  icon: React.ReactNode
  color: string
  prefix?: string
  suffix?: string
  precision?: number
  trend?: {
    value: number
    isUp: boolean
  }
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  prefix,
  suffix,
  precision,
  trend,
}) => {
  return (
    <Card>
      <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
        <div>
          <div style={{ color: '#666', marginBottom: 8 }}>{title}</div>
          <Statistic
            value={value}
            prefix={prefix}
            suffix={suffix}
            precision={precision}
            valueStyle={{ color, fontSize: 24, fontWeight: 600 }}
          />
          {trend && (
            <div style={{ marginTop: 4, fontSize: 12 }}>
              {trend.isUp ? (
                <span style={{ color: '#52c41a' }}>
                  <RiseOutlined /> {trend.value}%
                </span>
              ) : (
                <span style={{ color: '#ff4d4f' }}>
                  <FallOutlined /> {trend.value}%
                </span>
              )}
            </div>
          )}
        </div>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 8,
            background: `${color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            color,
          }}
        >
          {icon}
        </div>
      </Space>
    </Card>
  )
}

export default StatCard
