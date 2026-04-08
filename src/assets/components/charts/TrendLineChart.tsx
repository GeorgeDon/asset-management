import React from 'react'
import { Line } from '@ant-design/charts'
import { Card, Empty } from 'antd'

const mockTrendData = [
  { date: '2024-01-01', count: 11500, value: 78000000 },
  { date: '2024-01-05', count: 11800, value: 79500000 },
  { date: '2024-01-10', count: 12050, value: 81500000 },
  { date: '2024-01-15', count: 12458, value: 85620000 },
]

const TrendLineChart: React.FC<{ height?: number }> = ({ height = 300 }) => {
  const config = {
    data: mockTrendData,
    xField: 'date',
    yField: 'value',
    smooth: true,
    color: '#1890ff',
    point: {
      size: 4,
      shape: 'circle',
    },
    label: {
      formatter: (v: string) => `¥${(Number(v) / 1000000).toFixed(1)}M`,
    },
    tooltip: {
      formatter: (datum: { date: string; value: number }) => {
        return {
          name: '资产总值',
          value: `¥${datum.value.toLocaleString()}`,
        }
      },
    },
  }

  return (
    <Card styles={{ body: { padding: 12 } }}>
      {mockTrendData.length > 0 ? (
        <Line {...config} height={height} />
      ) : (
        <Empty description="暂无数据" />
      )}
    </Card>
  )
}

export default TrendLineChart
