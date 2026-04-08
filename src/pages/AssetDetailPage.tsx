import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Tabs,
  Tag,
  Button,
  Space,
  Timeline,
  Table,
  Avatar,
  Modal,
  message,
  Breadcrumb,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Asset, Assignment, MaintenanceRecord, ChangeLog } from '../types'
import PageHeader from '../assets/components/common/PageHeader'

const mockAsset: Asset = {
  id: '1',
  code: 'AST-00001',
  name: 'Dell笔记本电脑 P5520',
  type: 'electronics',
  categoryId: 'cat-1',
  categoryName: '电子设备',
  serialNumber: 'SN2023DELL5520',
  brand: 'Dell',
  model: 'Precision P5520',
  description: 'Dell移动工作站，适用于设计和开发工作',
  images: [],
  status: 'active',
  purchasePrice: 8999,
  purchaseDate: '2023-06-15',
  supplier: 'Dell官方旗舰店',
  warrantyExpiry: '2026-06-14',
  currentValue: 7500,
  locationId: 'loc-1',
  locationName: '总部办公楼 3层 301',
  building: '总部办公楼',
  floor: '3层',
  room: '301',
  assignedTo: 'user-1',
  assignedToName: '张三',
  assignmentDate: '2023-07-01',
  createdAt: '2023-06-15 10:30:00',
  updatedAt: '2024-01-15 14:20:00',
}

const mockAssignments: Assignment[] = [
  {
    id: '1',
    assetId: '1',
    assetName: 'Dell笔记本电脑 P5520',
    assignedTo: 'user-1',
    assignedToName: '张三',
    assignedBy: 'admin',
    assignedByName: '管理员',
    assignmentDate: '2023-07-01',
    status: 'active',
  },
  {
    id: '2',
    assetId: '1',
    assetName: 'Dell笔记本电脑 P5520',
    assignedTo: 'admin',
    assignedToName: '管理员',
    assignedBy: 'admin',
    assignedByName: '管理员',
    assignmentDate: '2023-06-15',
    actualReturnDate: '2023-06-30',
    status: 'returned',
  },
]

const mockMaintenance: MaintenanceRecord[] = [
  {
    id: '1',
    assetId: '1',
    assetName: 'Dell笔记本电脑 P5520',
    type: 'preventive',
    status: 'completed',
    description: '定期保养，更换硅脂，清理风扇',
    cost: 200,
    technician: '技术支持部',
    scheduledDate: '2024-01-10',
    completedDate: '2024-01-10',
    createdAt: '2024-01-05',
    updatedAt: '2024-01-10',
  },
]

const mockChangeLogs: ChangeLog[] = [
  {
    id: '1',
    entityType: 'asset',
    entityId: '1',
    entityName: 'Dell笔记本电脑 P5520',
    field: 'status',
    oldValue: 'in_storage',
    newValue: 'active',
    changedBy: 'admin',
    changedByName: '管理员',
    changedAt: '2023-07-01 09:30:00',
  },
  {
    id: '2',
    entityType: 'asset',
    entityId: '1',
    entityName: 'Dell笔记本电脑 P5520',
    field: 'location',
    oldValue: '仓库 A区 A-01',
    newValue: '总部办公楼 3层 301',
    changedBy: 'admin',
    changedByName: '管理员',
    changedAt: '2023-07-01 09:35:00',
  },
]

const statusMap: Record<string, { color: string; text: string }> = {
  active: { color: 'green', text: '使用中' },
  in_storage: { color: 'blue', text: '库存' },
  maintenance: { color: 'orange', text: '维保中' },
  retired: { color: 'default', text: '已报废' },
  lost: { color: 'red', text: '丢失' },
}

const typeMap: Record<string, string> = {
  equipment: '设备',
  furniture: '家具',
  vehicle: '车辆',
  electronics: '电子设备',
  software: '软件',
  other: '其他',
}

const AssetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('info')

  const { data: asset = mockAsset, isLoading } = useQuery({
    queryKey: ['asset', id],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 500))
      return mockAsset
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise((r) => setTimeout(r, 500))
      return { success: true }
    },
    onSuccess: () => {
      message.success('删除成功')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
      navigate('/assets')
    },
  })

  const assignmentColumns: ColumnsType<Assignment> = [
    { title: '使用人', dataIndex: 'assignedToName' },
    { title: '分配人', dataIndex: 'assignedByName' },
    { title: '分配时间', dataIndex: 'assignmentDate' },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {status === 'active' ? '使用中' : '已归还'}
        </Tag>
      ),
    },
    { title: '归还时间', dataIndex: 'actualReturnDate' },
  ]

  const maintenanceColumns: ColumnsType<MaintenanceRecord> = [
    { title: '日期', dataIndex: 'scheduledDate' },
    {
      title: '类型',
      dataIndex: 'type',
      render: (type: string) => {
        const map: Record<string, string> = {
          preventive: '预防性维护',
          corrective: '纠正性维护',
          inspection: '巡检',
          upgrade: '升级',
        }
        return map[type] || type
      },
    },
    { title: '描述', dataIndex: 'description', ellipsis: true },
    { title: '费用', dataIndex: 'cost', render: (v: number) => `¥${v || 0}` },
    { title: '技术人员', dataIndex: 'technician' },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status: string) => {
        const map: Record<string, { color: string; text: string }> = {
          scheduled: { color: 'blue', text: '已计划' },
          in_progress: { color: 'orange', text: '进行中' },
          completed: { color: 'green', text: '已完成' },
          cancelled: { color: 'default', text: '已取消' },
        }
        return <Tag color={map[status].color}>{map[status].text}</Tag>
      },
    },
  ]

  const changeLogColumns: ColumnsType<ChangeLog> = [
    { title: '时间', dataIndex: 'changedAt', width: 160 },
    { title: '操作人', dataIndex: 'changedByName', width: 100 },
    { title: '字段', dataIndex: 'field', width: 100 },
    { title: '旧值', dataIndex: 'oldValue', ellipsis: true },
    { title: '新值', dataIndex: 'newValue', ellipsis: true },
  ]

  const tabItems = [
    {
      key: 'info',
      label: '资产信息',
      children: (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="资产编号">{asset.code}</Descriptions.Item>
          <Descriptions.Item label="资产名称">{asset.name}</Descriptions.Item>
          <Descriptions.Item label="类型">{typeMap[asset.type]}</Descriptions.Item>
          <Descriptions.Item label="分类">{asset.categoryName}</Descriptions.Item>
          <Descriptions.Item label="品牌">{asset.brand}</Descriptions.Item>
          <Descriptions.Item label="型号">{asset.model}</Descriptions.Item>
          <Descriptions.Item label="序列号">{asset.serialNumber}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusMap[asset.status].color}>{statusMap[asset.status].text}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="购置日期">{asset.purchaseDate}</Descriptions.Item>
          <Descriptions.Item label="保修到期">{asset.warrantyExpiry}</Descriptions.Item>
          <Descriptions.Item label="购置价格">¥{asset.purchasePrice?.toLocaleString()}</Descriptions.Item>
          <Descriptions.Item label="当前价值">¥{asset.currentValue?.toLocaleString()}</Descriptions.Item>
          <Descriptions.Item label="供应商">{asset.supplier}</Descriptions.Item>
          <Descriptions.Item label="位置">{asset.locationName}</Descriptions.Item>
          <Descriptions.Item label="使用人">
            {asset.assignedToName ? (
              <Space>
                <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
                  {asset.assignedToName[0]}
                </Avatar>
                {asset.assignedToName}
              </Space>
            ) : (
              '-'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="分配日期">{asset.assignmentDate}</Descriptions.Item>
          <Descriptions.Item label="描述" span={2}>
            {asset.description || '-'}
          </Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      key: 'assignments',
      label: '分配历史',
      children: <Table columns={assignmentColumns} dataSource={mockAssignments} rowKey="id" pagination={false} />,
    },
    {
      key: 'maintenance',
      label: '维护记录',
      children: (
        <Table columns={maintenanceColumns} dataSource={mockMaintenance} rowKey="id" pagination={false} />
      ),
    },
    {
      key: 'changes',
      label: '变更日志',
      children: <Table columns={changeLogColumns} dataSource={mockChangeLogs} rowKey="id" pagination={false} />,
    },
  ]

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <a onClick={() => navigate('/assets')}>资产管理</a> },
          { title: asset.name },
        ]}
        style={{ marginBottom: 16 }}
      />

      <PageHeader
        title={asset.name}
        subtitle={asset.code}
        showBack
        backUrl="/assets"
        actions={
          <Space>
            <Button icon={<TeamOutlined />}>分配</Button>
            <Button icon={<EditOutlined />} onClick={() => navigate(`/assets/${id}/edit`)}>
              编辑
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => setDeleteModalOpen(true)}
            >
              删除
            </Button>
          </Space>
        }
      />

      <Card>
        <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />
      </Card>

      <Modal
        title="确认删除"
        open={deleteModalOpen}
        onOk={() => deleteMutation.mutate(id!)}
        onCancel={() => setDeleteModalOpen(false)}
        confirmLoading={deleteMutation.isPending}
      >
        确定要删除该资产吗？此操作不可撤销。
      </Modal>
    </div>
  )
}

export default AssetDetailPage
