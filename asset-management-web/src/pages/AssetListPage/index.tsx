import React, { useState } from 'react'
import { Card, Button, Space, Modal, Form, Input, Select, DatePicker, InputNumber, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AssetTable } from '@/components/AssetTable'
import { axiosInstance } from '@/api'
import { Asset } from '@/types'

interface AssetListParams {
  page?: number
  pageSize?: number
  status?: string
  category?: string
  search?: string
}

export const AssetListPage: React.FC = () => {
  const [params, setParams] = useState<AssetListParams>({
    page: 1,
    pageSize: 10,
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ['assets', params],
    queryFn: async () => {
      const response = await axiosInstance.get('/assets', { params })
      return response.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (values: Partial<Asset>) => {
      const response = await axiosInstance.post('/assets', values)
      return response.data
    },
    onSuccess: () => {
      message.success('Asset created successfully')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
      setIsModalOpen(false)
      form.resetFields()
    },
    onError: () => {
      message.error('Failed to create asset')
    },
  })

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }))
  }

  const handleSearch = (search: string) => {
    setParams((prev) => ({ ...prev, search, page: 1 }))
  }

  const handleFilterChange = (filters: Record<string, string>) => {
    setParams((prev) => ({ ...prev, ...filters, page: 1 }))
  }

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-red-500">Failed to load assets</div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Asset Management</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Asset
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <div data-testid="asset-list-skeleton" className="animate-pulse">
            <div className="h-64 bg-gray-200 rounded" />
          </div>
        </Card>
      ) : (
        <Card>
          <AssetTable
            data={data?.data || []}
            loading={isLoading}
            pagination={{
              page: params.page || 1,
              pageSize: params.pageSize || 10,
              total: data?.total || 0,
            }}
            onPageChange={handlePageChange}
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
          />
        </Card>
      )}

      <Modal
        title="Create New Asset"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => createMutation.mutate(values)}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="assetCode" label="Asset Code" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="categoryId" label="Category" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="1">Computers</Select.Option>
              <Select.Option value="2">Monitors</Select.Option>
              <Select.Option value="3">Peripherals</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="available">Available</Select.Option>
              <Select.Option value="in-use">In Use</Select.Option>
              <Select.Option value="maintenance">Maintenance</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="purchasePrice" label="Purchase Price">
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="location" label="Location">
            <Input />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                Create
              </Button>
              <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
