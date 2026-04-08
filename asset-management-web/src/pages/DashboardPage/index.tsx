import React, { useEffect, useState } from 'react'
import { Row, Col, Card, Skeleton } from 'antd'
import { Statistic } from 'antd'
import { LaptopOutlined, DollarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { Pie } from '@ant-design/charts'
import { Line } from '@ant-design/charts'
import { useQuery } from '@tanstack/react-query'
import { axiosInstance } from '@/api'

interface DashboardStats {
  totalAssets: number
  totalValue: number
  availableAssets: number
  inUseAssets: number
  maintenanceAssets: number
  retiredAssets: number
  recentActivities: Array<{
    id: string
    action: string
    asset: string
    user: string
    timestamp: string
  }>
  categoryDistribution: Array<{
    category: string
    count: number
  }>
  monthlyTrend: Array<{
    month: string
    count: number
  }>
}

export const DashboardPage: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await axiosInstance.get('/statistics/dashboard')
      return response.data as DashboardStats
    },
  })

  if (isLoading) {
    return (
      <div className="p-6" data-testid="dashboard-skeleton">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-red-500">Error loading dashboard</div>
        </Card>
      </div>
    )
  }

  const pieConfig = {
    data: data?.categoryDistribution || [],
    angleField: 'count',
    colorField: 'category',
    radius: 0.8,
    label: { text: 'count', position: 'outside' },
  }

  const lineConfig = {
    data: data?.monthlyTrend || [],
    xField: 'month',
    yField: 'count',
    smooth: true,
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Assets"
              value={data?.totalAssets}
              prefix={<LaptopOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Value"
              value={data?.totalValue}
              prefix={<DollarOutlined />}
              formatter={(value) => `¥${Number(value).toLocaleString()}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Available"
              value={data?.availableAssets}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="In Use"
              value={data?.inUseAssets}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Category Distribution">
            <Pie {...pieConfig} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Monthly Trend">
            <Line {...lineConfig} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mt-6">
        <Col span={24}>
          <Card title="Recent Activities">
            <div className="space-y-2">
              {data?.recentActivities.map((activity) => (
                <div key={activity.id} className="flex justify-between items-center border-b pb-2">
                  <span>
                    <span className="font-medium">{activity.action}</span> - {activity.asset}
                  </span>
                  <span className="text-gray-500">
                    {activity.user} • {new Date(activity.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
