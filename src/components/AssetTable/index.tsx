import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Avatar, Space, Button, Dropdown } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { MenuProps } from 'antd'
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
} from '@ant-design/icons'
import type { Asset } from '../../types'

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

interface AssetTableProps {
  data: Asset[]
  loading?: boolean
  pagination?: TablePaginationConfig
  rowSelection?: {
    selectedRowKeys: React.Key[]
    onChange: (keys: React.Key[]) => void
  }
  onTableChange?: (pagination: TablePaginationConfig, filters: Record<string, any>, sorter: Record<string, any>) => void
  onDelete?: (id: string) => void
}

const AssetTable: React.FC<AssetTableProps> = ({
  data,
  loading,
  pagination,
  rowSelection,
  onTableChange,
  onDelete,
}) => {
  const navigate = useNavigate()

  const columns: ColumnsType<Asset> = [
    {
      title: '资产名称',
      dataIndex: 'name',
      width: 200,
      ellipsis: true,
      sorter: true,
      render: (name: string, record) => (
        <a onClick={() => navigate(`/assets/${record.id}`)}>{name}</a>
      ),
    },
    {
      title: '资产编号',
      dataIndex: 'code',
      width: 120,
      sorter: true,
      render: (code: string) => <Tag>{code}</Tag>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      render: (type: string) => typeMap[type] || type,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const statusInfo = statusMap[status] || { color: 'default', text: status }
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
      },
    },
    {
      title: '位置',
      dataIndex: 'locationName',
      width: 180,
      ellipsis: true,
    },
    {
      title: '分类',
      dataIndex: 'categoryName',
      width: 100,
    },
    {
      title: '使用人',
      dataIndex: 'assignedToName',
      width: 100,
      render: (name: string) =>
        name ? (
          <Space>
            <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
              {name[0]}
            </Avatar>
            {name}
          </Space>
        ) : (
          '-'
        ),
    },
    {
      title: '购买日期',
      dataIndex: 'purchaseDate',
      width: 120,
      sorter: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      width: 160,
      sorter: true,
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            icon: <EyeOutlined />,
            label: '查看详情',
            onClick: () => navigate(`/assets/${record.id}`),
          },
          {
            key: 'edit',
            icon: <EditOutlined />,
            label: '编辑',
            onClick: () => navigate(`/assets/${record.id}/edit`),
          },
          { type: 'divider' },
          {
            key: 'delete',
            icon: <DeleteOutlined />,
            label: '删除',
            danger,
            onClick: () => onDelete?.(record.id),
          },
        ]
        return (
          <Space>
            <Button type="text" size="small" icon={<EyeOutlined />} onClick={() => navigate(`/assets/${record.id}`)} />
            <Button type="text" size="small" icon={<EditOutlined />} onClick={() => navigate(`/assets/${record.id}/edit`)} />
            <Dropdown menu={{ items }} trigger={['click']}>
              <Button type="text" size="small" icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        )
      },
    },
  ]

  return (
    <Table
      columns={columns}
      dataSource={data}
      rowKey="id"
      loading={loading}
      rowSelection={rowSelection}
      pagination={pagination}
      onChange={onTableChange}
      scroll={{ x: 1200 }}
    />
  )
}

export default AssetTable
