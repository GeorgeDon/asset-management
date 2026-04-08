import React from 'react'
import { Bar } from '@ant-design/charts'
import { Card, Empty } from 'antd'

const mockData = [
  { category: '电子设备', count: 4520, value: 25000000 },
  { category: '办公家具', count: 2150, value: 8500000 },
  { category: '生产设备', count: 1820, value: 32000000 },
  { category: '交通工具', count: 650, value: 15000000 },
  { category: '软件资产', count: 2318, value: 5120000 },
]

const CategoryBarChart: React.FC<{ height?: number }> = ({ height = 300 }) => {
  const config = {
    data: mockData,
    xField: 'count',
    yField: 'category',
    seriesField: 'category',
    legend: {
      position: 'top-right' as const,
    },
    color: ['#1890ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96'],
    label: {
      formatter: (v: { count: number; value: number }) =>
        `${v.count}件 / ¥${(v.value / 1000000).toFixed(1)}M`,
    },
    tooltip: {
      formatter: (datum: { category: string; count: number; value: number }) => {
        return {
          name: datum.category,
          value: `${datum.count}件 / ¥${datum.value.toLocaleString()}`,
        }
      },
    },
  }

  return (
    <Card styles={{ body: { padding: 12 } }}>
      {mockData.length > 0 ? (
        <Bar {...config} height={height} />
      ) : (
        <Empty description="暂无数据" />
      )}
    </Card>
  )
}

export default CategoryBarChart
