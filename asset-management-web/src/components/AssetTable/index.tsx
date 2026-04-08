import React from 'react'
import { Table, Tag, Checkbox, Space, Input, Select, Button, Pagination } from 'antd'
import type { TableProps, TablePaginationConfig } from 'antd'
import type { FilterValue, SorterResult } from 'antd/es/table/interface'
import { SearchOutlined, FilterOutlined } from '@ant-design/icons'
import { Asset } from '@/types/asset'

interface AssetTableProps {
  data: Asset[]
  loading?: boolean
  pagination: {
    page: number
    pageSize: number
    total: number
  }
  search?: string
  onSelectionChange?: (selectedIds: string[]) => void
  onPageChange?: (page: number) => void
  onSort?: (field: string, order: 'asc' | 'desc') => void
  onSearch?: (value: string) => void
  onFilterChange?: (filters: Record<string, string>) => void
}

const statusColors: Record<string, string> = {
  'available': 'green',
  'in-use': 'blue',
  'maintenance': 'orange',
  'retired': 'gray',
}

const statusLabels: Record<string, string> = {
  'available': 'Available',
  'in-use': 'In Use',
  'maintenance': 'Maintenance',
  'retired': 'Retired',
}

export const AssetTable: React.FC<AssetTableProps> = ({
  data,
  loading,
  pagination,
  search,
  onSelectionChange,
  onPageChange,
  onSort,
  onSearch,
  onFilterChange,
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = React.useState<React.Key[]>([])

  const columns: TableProps<Asset>['columns'] = [
    {
      title: 'Asset Code',
      dataIndex: 'assetCode',
      key: 'assetCode',
      sorter: true,
      width: 120,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Category',
      dataIndex: 'categoryId',
      key: 'category',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status]} className={`status-${status}`}>
          {statusLabels[status]}
        </Tag>
      ),
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Purchase Price',
      dataIndex: 'purchasePrice',
      key: 'purchasePrice',
      render: (price: number) => `¥${price.toLocaleString()}`,
    },
  ]

  const handleTableChange = (
    paginationConfig: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
    sorter: SorterResult<Asset> | SorterResult<Asset>[]
  ) => {
    if (onSort && !Array.isArray(sorter)) {
      onSort(sorter.field as string, sorter.order === 'ascend' ? 'asc' : 'desc')
    }
    if (filters.status && onFilterChange) {
      onFilterChange({ status: filters.status[0] as string })
    }
  }

  const handleSelectionChange = (keys: React.Key[]) => {
    setSelectedRowKeys(keys)
    onSelectionChange?.(keys as string[])
  }

  const rowSelection = {
    selectedRowKeys,
    onChange: handleSelectionChange,
  }

  return (
    <div className="space-y-4">
      <Space className="mb-4">
        <Input
          placeholder="Search assets..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => onSearch?.(e.target.value)}
          className="w-64"
        />
        <Select
          placeholder="Status"
          allowClear
          style={{ width: 120 }}
          onChange={(value) => onFilterChange?.({ status: value })}
        >
          <Select.Option value="available">Available</Select.Option>
          <Select.Option value="in-use">In Use</Select.Option>
          <Select.Option value="maintenance">Maintenance</Select.Option>
          <Select.Option value="retired">Retired</Select.Option>
        </Select>
      </Space>

      {loading ? (
        <div data-testid="table-loading-skeleton" className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No assets found
        </div>
      ) : (
        <>
          <Table
            rowSelection={rowSelection}
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={false}
            onChange={handleTableChange}
          />
          
          <div className="flex justify-between items-center mt-4">
            <span className="text-gray-500">
              {pagination.page * pagination.pageSize - pagination.pageSize + 1} - {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total}
            </span>
            <Pagination
              current={pagination.page}
              pageSize={pagination.pageSize}
              total={pagination.total}
              onChange={onPageChange}
              showSizeChanger={false}
            />
          </div>
        </>
      )}
    </div>
  )
}
