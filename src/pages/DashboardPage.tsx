import React from 'react'
import { Row, Col, Card, Statistic, Table, List, Tag, Avatar, Space, Progress } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  RiseOutlined,
  FallOutlined,
  AssetOutlined,
  CheckCircleOutlined,
  ToolOutlined,
  HistoryOutlined,
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import StatusPieChart from '../assets/components/charts/StatusPieChart'
import TrendLineChart from '../assets/components/charts/TrendLineChart'
import CategoryBarChart from '../assets/components/charts/CategoryBarChart'
import PageHeader from '../assets/components/common/PageHeader'
import StatCard from '../assets/components/common/StatCard'
import type { DashboardStats, RecentOperation, PendingTask } from '../types'

const mockStats: DashboardStats = {
  totalAssets: 12458,
  totalValue: 85620000,
  activeAssets: 8920,
  inStorageAssets: 2150,
  underMaintenance: 680,
  retiredAssets: 708,
  assignedAssets: 7650,
  unassignedAssets: 1270,
}

const mockRecentOperations: RecentOperation[] = [
  {
    id: '1',
    type: 'assign',
    description: '分配给 张三',
    userId: '1',
    userName: '李四',
    entityType: 'asset',
    entityId: '101',
    entityName: 'Dell笔记本电脑 P5520',
    createdAt: '2024-01-15 14:30:22',
  },
  {
    id: '2',
    type: 'maintenance',
    description: '完成维护保养',
    userId: '2',
    userName: '王五',
    entityType: 'asset',
    entityId: '102',
    entityName: '丰田凯美瑞 轿车',
    createdAt: '2024-01-15 13:20:10',
  },
  {
    id: '3',
    type: 'create',
    description: '新增资产',
    userId: '1',
    userName: '李四',
    entityType: 'asset',
    entityId: '103',
    entityName: 'iPhone 15 Pro Max',
    createdAt: '2024-01-15 11:45:33',
  },
  {
    id: '4',
    type: 'update',
    description: '更新位置信息',
    userId: '3',
    userName: '赵六',
    entityType: 'asset',
    entityId: '104',
    entityName: 'HP LaserJet 打印机',
    createdAt: '2024-01-15 10:15:08',
  },
  {
    id: '5',
    type: 'return',
    description: '资产归还',
    userId: '4',
    userName: '钱七',
    entityType: 'asset',
    entityId: '105',
    entityName: 'ThinkPad X1 Carbon',
    createdAt: '2024-01-15 09:30:45',
  },
]

const mockPendingTasks: PendingTask[] = [
  {
    id: '1',
    type: 'maintenance',
    title: '设备定期保养',
    description: '服务器机房空调维护',
    priority: 'high',
    dueDate: '2024-01-20',
    relatedAssetId: '201',
    relatedAssetName: '美的空调 KFR-72LW',
    createdAt: '2024-01-10',
  },
  {
    id: '2',
    type: 'return',
    title: '资产归还提醒',
    description: '投影仪借出超期',
    priority: 'medium',
    dueDate: '2024-01-18',
    relatedAssetId: '202',
    relatedAssetName: '爱普生投影仪 EB-X51',
    createdAt: '2024-01-08',
  },
  {
    id: '3',
    type: 'warranty',
    title: '质保期即将到期',
    description: '3台UPS电池组质保期将至',
    priority: 'low',
    dueDate: '2024-01-31',
    createdAt: '2024-01-12',
  },
]

const operationTypeMap = {
  create: { color: 'green', text: '新增' },
  update: { color: 'blue', text: '更新' },
  delete: { color: 'red', text: '删除' },
  assign: { color: 'purple', text: '分配' },
  return: { color: 'orange', text: '归还' },
  maintenance: { color: 'cyan', text: '维护' },
}

const priorityMap = {
  low: { color: 'green', text: '低' },
  medium: { color: 'orange', text: '中' },
  high: { color: 'red', text: '高' },
}

const DashboardPage: React.FC = () => {
  const { data: stats = mockStats } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 500))
      return mockStats
    },
  })

  const operationColumns: ColumnsType<RecentOperation> = [
    {
      title: '操作类型',
      dataIndex: 'type',
      width: 100,
      render: (type: keyof typeof operationTypeMap) => (
        <Tag color={operationTypeMap[type].color}>{operationTypeMap[type].text}</Tag>
      ),
    },
    {
      title: '资产名称',
      dataIndex: 'entityName',
      ellipsis: true,
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true,
    },
    {
      title: '操作人',
      dataIndex: 'userName',
      width: 100,
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      width: 160,
    },
  ]

  return (
    <div>
      <PageHeader
        title="仪表盘"
        subtitle="欢迎回来，了解资产整体状况"
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="资产总数"
            value={stats.totalAssets}
            icon={<AssetOutlined />}
            color="#1890ff"
            suffix="件"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="资产总值"
            value={stats.totalValue}
            icon={<RiseOutlined />}
            color="#52c41a"
            prefix="¥"
            precision={2}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="使用中"
            value={stats.activeAssets}
            icon={<CheckCircleOutlined />}
            color="#722ed1"
            suffix="件"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="维保中"
            value={stats.underMaintenance}
            icon={<ToolOutlined />}
            color="#fa8c16"
            suffix="件"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="资产状态分布">
            <StatusPieChart height={300} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="资产趋势">
            <TrendLineChart height={300} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title="最近操作记录"
            extra={<a href="/records">查看全部</a>}
          >
            <Table
              columns={operationColumns}
              dataSource={mockRecentOperations}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="待处理事项">
            <List
              itemLayout="horizontal"
              dataSource={mockPendingTasks}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{item.title}</span>
                        <Tag color={priorityMap[item.priority].color}>
                          {priorityMap[item.priority].text}
                        </Tag>
                      </Space>
                    }
                    description={
                      <Space direction="vertical" size={0}>
                        <span style={{ color: '#666' }}>{item.description}</span>
                        {item.relatedAssetName && (
                          <span style={{ fontSize: 12, color: '#999' }}>
                            资产: {item.relatedAssetName}
                          </span>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="分类分布">
            <CategoryBarChart height={300} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DashboardPage
