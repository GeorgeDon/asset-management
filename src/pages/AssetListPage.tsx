import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, Button, Space, Modal, message } from 'antd'
import { PlusOutlined, DownloadOutlined, ReloadOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { TablePaginationConfig } from 'antd/es/table'
import type { AssetFilters } from '../types'
import { getAssets, deleteAsset, exportAssets } from '../api/assets'
import PageHeader from '../assets/components/common/PageHeader'
import BatchActionBar from '../assets/components/common/BatchActionBar'
import AssetFilter from '../components/AssetFilter'
import AssetTable from '../components/AssetTable'

const categoryTreeData = [
  { value: 'cat-1', title: '电子设备', children: [{ value: 'cat-1-1', title: '电脑' }, { value: 'cat-1-2', title: '手机' }] },
  { value: 'cat-2', title: '交通工具', children: [{ value: 'cat-2-1', title: '轿车' }, { value: 'cat-2-2', title: '货车' }] },
  { value: 'cat-3', title: '办公设备' },
]

const locationTreeData = [
  { value: 'loc-1', title: '总部办公楼', children: [{ value: 'loc-1-1', title: '3层 301' }, { value: 'loc-1-2', title: '3层 302' }] },
  { value: 'loc-2', title: '研发中心' },
  { value: 'loc-3', title: '仓库', children: [{ value: 'loc-3-1', title: 'A区 A-01' }, { value: 'loc-3-2', title: 'B区 B-01' }] },
]

const AssetListPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [filters, setFilters] = useState<AssetFilters>({
    search: searchParams.get('search') || undefined,
    status: searchParams.get('status')?.split(',').filter(Boolean) || undefined,
    categoryId: searchParams.get('categoryId') || undefined,
    locationId: searchParams.get('locationId') || undefined,
  })
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 })
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    const params: Record<string, string> = {}
    if (filters.search) params.search = filters.search
    if (filters.status?.length) params.status = filters.status.join(',')
    if (filters.categoryId) params.categoryId = filters.categoryId
    if (filters.locationId) params.locationId = filters.locationId
    setSearchParams(params)
  }, [filters, setSearchParams])

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['assets', 'list', filters, pagination],
    queryFn: async () => {
      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        search: filters.search,
        status: filters.status,
        categoryId: filters.categoryId,
        locationId: filters.locationId,
        sortBy: 'created_at',
        sortOrder: 'desc' as const,
      }
      return getAssets(params)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAsset,
    onSuccess: () => {
      message.success('删除成功')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
      setDeleteModalOpen(false)
      setDeletingId(null)
    },
    onError: () => {
      message.error('删除失败')
    },
  })

  const handleFilterChange = (newFilters: AssetFilters) => {
    setFilters(newFilters)
    setPagination({ ...pagination, current: 1 })
  }

  const handleReset = () => {
    setFilters({})
    setPagination({ current: 1, pageSize: 20 })
  }

  const handleTableChange = (pag: TablePaginationConfig) => {
    setPagination({ current: pag.current || 1, pageSize: pag.pageSize || 20 })
  }

  const handleExport = async () => {
    try {
      const blob = await exportAssets(filters)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'assets.csv'
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('导出成功')
    } catch {
      message.error('导出失败')
    }
  }

  const handleRefresh = () => {
    refetch()
  }

  const getRowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  }

  return (
    <div>
      <PageHeader
        title="资产管理"
        subtitle="管理所有资产信息"
        actions={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
              刷新
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/assets/new')}>
              新建资产
            </Button>
          </Space>
        }
      />

      <AssetFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        categoryTreeData={categoryTreeData}
        locationTreeData={locationTreeData}
      />

      <BatchActionBar
        selectedCount={selectedRowKeys.length}
        onClear={() => setSelectedRowKeys([])}
        onBatchAssign={() => message.info('批量分配功能')}
        onBatchExport={() => message.info('批量导出功能')}
        onBatchDelete={() => message.info('批量删除功能')}
      />

      <Card>
        <AssetTable
          data={data?.data || []}
          loading={isLoading}
          rowSelection={getRowSelection}
          pagination={{
            ...pagination,
            total: data?.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onTableChange={handleTableChange}
          onDelete={(id) => {
            setDeletingId(id)
            setDeleteModalOpen(true)
          }}
        />
      </Card>

      <Modal
        title="确认删除"
        open={deleteModalOpen}
        onOk={() => deletingId && deleteMutation.mutate(deletingId)}
        onCancel={() => {
          setDeleteModalOpen(false)
          setDeletingId(null)
        }}
        confirmLoading={deleteMutation.isPending}
      >
        确定要删除该资产吗？此操作不可撤销。
      </Modal>
    </div>
  )
}

export default AssetListPage
