import React from 'react'
import { Card, Statistic, Tag } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'

interface Trend {
  value: number
  isPositive: boolean
}

interface StatCardProps {
  title: string
  value: number
  icon?: string
  trend?: Trend
  suffix?: string
  loading?: boolean
  error?: string
  format?: 'number' | 'currency'
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  suffix,
  loading,
  error,
  format = 'number',
}) => {
  if (loading) {
    return (
      <Card data-testid="stat-card-skeleton">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
          <div className="h-8 bg-gray-200 rounded w-32" />
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <div className="text-red-500">{error}</div>
      </Card>
    )
  }

  const formattedValue = format === 'currency'
    ? `¥${value.toLocaleString()}`
    : value.toLocaleString()

  return (
    <Card>
      <Statistic
        title={title}
        value={formattedValue}
        suffix={suffix}
        prefix={icon && <span className="mr-2">{icon}</span>}
      />
      {trend && (
        <Tag color={trend.isPositive ? 'green' : 'red'} className="mt-2">
          {trend.isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          {Math.abs(trend.value)}%
        </Tag>
      )}
    </Card>
  )
}
