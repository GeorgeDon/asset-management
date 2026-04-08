import React from 'react'
import { Pie } from '@ant-design/charts'
import { Card, Empty } from 'antd'

const mockData = [
  { status: '使用中', count: 8920 },
  { status: '库存', count: 2150 },
  { status: '维保中', count: 680 },
  { status: '已报废', count: 708 },
]

const StatusPieChart: React.FC<{ height?: number }> = ({ height = 300 }) => {
  const config = {
    data: mockData,
    angleField: 'count',
    colorField: 'status',
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{percentage}',
    },
    legend: {
      position: 'right',
    },
    color: ['#1890ff', '#52c41a', '#fa8c16', '#ff4d4f'],
    statistic: {
      title: {
        content: '总计',
      },
      content: {
        content: '12,458',
      },
    },
  }

  return (
    <Card styles={{ body: { padding: 12 } }}>
      {mockData.length > 0 ? (
        <Pie {...config} height={height} />
      ) : (
        <Empty description="暂无数据" />
      )}
    </Card>
  )
}

export default StatusPieChart
