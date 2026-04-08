import React, { useState, useEffect, useCallback } from 'react'
import {
  Card,
  Tree,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Popconfirm,
  Empty,
  Tag,
  TreeSelect,
  Spin,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import type { TreeDataNode } from '../types'
import PageHeader from '../assets/components/common/PageHeader'
import {
  getLocationTree,
  createLocation,
  updateLocation,
  deleteLocation,
  LocationTree,
  LocationCreate,
  LocationUpdate,
} from '../api/locations'

const LocationListPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<LocationTree | null>(null)
  const [form] = Form.useForm()
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])
  const [treeData, setTreeData] = useState<LocationTree[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getLocationTree()
      setTreeData(data)
      const rootKeys = data.map((loc) => loc.id)
      setExpandedKeys(rootKeys)
    } catch (err) {
      message.error('获取位置列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTree()
  }, [fetchTree])

  const transformToTreeData = (locations: LocationTree[]): TreeDataNode[] => {
    return locations.map((loc) => ({
      key: loc.id,
      title: loc.name,
      data: loc,
      children: loc.children && loc.children.length > 0 ? transformToTreeData(loc.children) : undefined,
    }))
  }

  const findLocationById = (id: string, locations: LocationTree[]): LocationTree | null => {
    for (const loc of locations) {
      if (loc.id === id) return loc
      if (loc.children) {
        const found = findLocationById(id, loc.children)
        if (found) return found
      }
    }
    return null
  }

  const getAllLocationIds = (locations: LocationTree[]): string[] => {
    const ids: string[] = []
    const collect = (locs: LocationTree[]) => {
      for (const loc of locs) {
        ids.push(loc.id)
        if (loc.children) collect(loc.children)
      }
    }
    collect(locations)
    return ids
  }

  const handleEdit = (location: LocationTree) => {
    setEditingLocation(location)
    form.setFieldsValue({
      name: location.name,
      code: location.code,
      parentId: location.parentId,
      locationType: location.locationType,
      addressLine1: location.addressLine1,
      addressLine2: location.addressLine2,
      city: location.city,
      state: location.state,
      postalCode: location.postalCode,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      capacity: location.capacity,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteLocation(id)
      message.success('删除成功')
      fetchTree()
    } catch (err: unknown) {
      const error = err as { message?: string }
      message.error(error?.message || '删除失败')
    }
  }

  const handleSubmit = async (values: Record<string, unknown>) => {
    setSubmitting(true)
    try {
      const data: LocationCreate | LocationUpdate = {
        name: values.name as string,
        code: values.code as string,
        parentId: values.parentId as string | undefined,
        locationType: values.locationType as string,
        addressLine1: values.addressLine1 as string | undefined,
        addressLine2: values.addressLine2 as string | undefined,
        city: values.city as string | undefined,
        state: values.state as string | undefined,
        postalCode: values.postalCode as string | undefined,
        country: values.country as string | undefined,
        latitude: values.latitude as number | undefined,
        longitude: values.longitude as number | undefined,
        capacity: values.capacity as number | undefined,
      }

      if (editingLocation) {
        await updateLocation(editingLocation.id, data)
        message.success('更新成功')
      } else {
        await createLocation(data)
        message.success('创建成功')
      }
      setModalOpen(false)
      setEditingLocation(null)
      form.resetFields()
      fetchTree()
    } catch (err: unknown) {
      const error = err as { message?: string }
      message.error(error?.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const renderTreeTitle = (location: LocationTree) => {
    return (
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Space direction="vertical" size={0}>
          <Space>
            <span>{location.name}</span>
            <Tag>{location.code}</Tag>
            {location.latitude && location.longitude && (
              <EnvironmentOutlined style={{ color: '#52c41a' }} />
            )}
            <span style={{ color: '#999', fontSize: 12 }}>({location.assetCount}件)</span>
          </Space>
          {(location.addressLine1 || location.city) && (
            <span style={{ color: '#999', fontSize: 12 }}>
              {[location.addressLine1, location.city].filter(Boolean).join(', ')}
            </span>
          )}
        </Space>
        <Space>
          <Button
            type="text"
            size="small"
            icon={<PlusOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              setEditingLocation(null)
              form.resetFields()
              form.setFieldsValue({ parentId: location.id })
              setModalOpen(true)
            }}
          />
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              handleEdit(location)
            }}
          />
          <Popconfirm
            title="确定要删除该位置吗？"
            description={location.assetCount > 0 ? `该位置下有 ${location.assetCount} 个资产，无法删除` : '如果位置下有资产，将无法删除'}
            onConfirm={(e) => {
              e?.stopPropagation()
              handleDelete(location.id)
            }}
            onCancel={(e) => e?.stopPropagation()}
            okButtonProps={{ disabled: location.assetCount > 0 }}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => e.stopPropagation()}
              disabled={location.assetCount > 0}
            />
          </Popconfirm>
        </Space>
      </Space>
    )
  }

  return (
    <div>
      <PageHeader
        title="位置管理"
        subtitle="管理资产位置和地理信息"
        actions={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchTree}>
              刷新
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingLocation(null)
                form.resetFields()
                setModalOpen(true)
              }}
            >
              新建位置
            </Button>
          </Space>
        }
      />

      <Card>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : treeData.length === 0 ? (
          <Empty description="暂无位置" />
        ) : (
          <Tree
            showLine
            expandedKeys={expandedKeys}
            onExpand={(keys) => setExpandedKeys(keys as string[])}
            treeData={transformToTreeData(treeData)}
            titleRender={(nodeData) => {
              const location = findLocationById(nodeData.key as string, treeData)
              if (!location) return <span>{nodeData.title}</span>
              return renderTreeTitle(location)
            }}
          />
        )}
      </Card>

      <Modal
        title={editingLocation ? '编辑位置' : '新建位置'}
        open={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalOpen(false)
          setEditingLocation(null)
          form.resetFields()
        }}
        confirmLoading={submitting}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="位置名称" rules={[{ required: true, message: '请输入位置名称' }]}>
            <Input placeholder="请输入位置名称" />
          </Form.Item>
          <Form.Item name="code" label="位置编码" rules={[{ required: true, message: '请输入位置编码' }]}>
            <Input placeholder="如 HQ" />
          </Form.Item>
          <Form.Item name="locationType" label="位置类型" rules={[{ required: true, message: '请选择位置类型' }]}>
            <Select placeholder="请选择位置类型">
              <Select.Option value="building">建筑物</Select.Option>
              <Select.Option value="floor">楼层</Select.Option>
              <Select.Option value="room">房间</Select.Option>
              <Select.Option value="warehouse">仓库</Select.Option>
              <Select.Option value="factory">工厂</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="parentId" label="上级位置">
            <TreeSelect
              placeholder="请选择上级位置"
              treeData={transformToTreeData(treeData)}
              allowClear
              treeDefaultExpandAll
              disabled={editingLocation !== null}
            />
          </Form.Item>
          <Form.Item name="addressLine1" label="详细地址">
            <Input placeholder="请输入详细地址" />
          </Form.Item>
          <Space style={{ width: '100%' }} size="middle">
            <Form.Item name="city" label="城市" style={{ flex: 1 }}>
              <Input placeholder="城市" />
            </Form.Item>
            <Form.Item name="state" label="省份" style={{ flex: 1 }}>
              <Input placeholder="省份" />
            </Form.Item>
            <Form.Item name="postalCode" label="邮政编码" style={{ width: 120 }}>
              <Input placeholder="邮政编码" />
            </Form.Item>
          </Space>
          <Form.Item name="country" label="国家">
            <Input defaultValue="中国" placeholder="国家" />
          </Form.Item>
          <Space style={{ width: '100%' }} size="middle">
            <Form.Item name="latitude" label="纬度" style={{ flex: 1 }}>
              <InputNumber placeholder="纬度" precision={6} step={0.000001} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="longitude" label="经度" style={{ flex: 1 }}>
              <InputNumber placeholder="经度" precision={6} step={0.000001} style={{ width: '100%' }} />
            </Form.Item>
          </Space>
          <Form.Item name="capacity" label="容量">
            <InputNumber placeholder="容量（可选）" min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default LocationListPage
