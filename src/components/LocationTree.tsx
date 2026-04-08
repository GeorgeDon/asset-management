import React, { useState, useEffect, useCallback } from 'react'
import { Tree, TreeSelect, Spin, message, Button, Space, Modal, Form, Input, InputNumber, Select, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EnvironmentOutlined } from '@ant-design/icons'
import type { TreeDataNode } from '../types'
import {
  getLocationTree,
  createLocation,
  updateLocation,
  deleteLocation,
  LocationTree,
  LocationCreate,
  LocationUpdate,
} from '../api/locations'

interface LocationTreeSelectProps {
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  allowClear?: boolean
  disabled?: boolean
  treeDefaultExpandAll?: boolean
}

export const LocationTreeSelect: React.FC<LocationTreeSelectProps> = ({
  value,
  onChange,
  placeholder = '请选择位置',
  allowClear = true,
  disabled = false,
  treeDefaultExpandAll = true,
}) => {
  const [treeData, setTreeData] = useState<LocationTree[]>([])
  const [loading, setLoading] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getLocationTree()
      setTreeData(data)
    } catch {
      message.error('获取位置失败')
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
      value: loc.id,
      children: loc.children?.length ? transformToTreeData(loc.children) : undefined,
    }))
  }

  if (loading) {
    return <Spin size="small" />
  }

  return (
    <TreeSelect
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      allowClear={allowClear}
      disabled={disabled}
      treeData={transformToTreeData(treeData)}
      treeDefaultExpandAll={treeDefaultExpandAll}
      style={{ width: '100%' }}
    />
  )
}

interface LocationTreeComponentProps {
  showActions?: boolean
  onRefresh?: () => void
}

export const LocationTreeComponent: React.FC<LocationTreeComponentProps> = ({
  showActions = true,
  onRefresh,
}) => {
  const [treeData, setTreeData] = useState<LocationTree[]>([])
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<LocationTree | null>(null)
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getLocationTree()
      setTreeData(data)
      setExpandedKeys(data.map((loc) => loc.id))
    } catch {
      message.error('获取位置失败')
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
      children: loc.children?.length ? transformToTreeData(loc.children) : undefined,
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

  const handleEdit = (location: LocationTree) => {
    setEditingLocation(location)
    form.setFieldsValue({
      name: location.name,
      code: location.code,
      parentId: location.parentId,
      locationType: location.locationType,
      addressLine1: location.addressLine1,
      city: location.city,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteLocation(id)
      message.success('删除成功')
      fetchTree()
      onRefresh?.()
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
        city: values.city as string | undefined,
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
      onRefresh?.()
    } catch (err: unknown) {
      const error = err as { message?: string }
      message.error(error?.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const renderTitle = (location: LocationTree) => (
    <Space direction="vertical" size={0}>
      <Space>
        <span>{location.name}</span>
        {location.latitude && location.longitude && <EnvironmentOutlined style={{ color: '#52c41a' }} />}
        <span style={{ color: '#999', fontSize: 12 }}>({location.assetCount}件)</span>
        {showActions && (
          <Space size="small">
            <Button type="text" size="small" icon={<PlusOutlined />} onClick={() => {
              setEditingLocation(null)
              form.resetFields()
              form.setFieldsValue({ parentId: location.id })
              setModalOpen(true)
            }} />
            <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEdit(location)} />
            <Popconfirm
              title="确定删除？"
              description={location.assetCount > 0 ? `有 ${location.assetCount} 个资产关联` : undefined}
              onConfirm={() => handleDelete(location.id)}
              disabled={location.assetCount > 0}
            >
              <Button type="text" size="small" danger icon={<DeleteOutlined />} disabled={location.assetCount > 0} />
            </Popconfirm>
          </Space>
        )}
      </Space>
      {location.addressLine1 && <span style={{ color: '#999', fontSize: 12 }}>{location.addressLine1}</span>}
    </Space>
  )

  return (
    <>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 20 }}><Spin /></div>
      ) : (
        <Tree
          showLine
          expandedKeys={expandedKeys}
          onExpand={(keys) => setExpandedKeys(keys as string[])}
          treeData={transformToTreeData(treeData)}
          titleRender={(nodeData) => {
            const location = findLocationById(nodeData.key as string, treeData)
            return location ? renderTitle(location) : <span>{nodeData.title}</span>
          }}
        />
      )}

      <Modal
        title={editingLocation ? '编辑位置' : '新建位置'}
        open={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => { setModalOpen(false); setEditingLocation(null); form.resetFields(); }}
        confirmLoading={submitting}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="编码" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="locationType" label="类型" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="building">建筑物</Select.Option>
              <Select.Option value="floor">楼层</Select.Option>
              <Select.Option value="room">房间</Select.Option>
              <Select.Option value="warehouse">仓库</Select.Option>
              <Select.Option value="factory">工厂</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="parentId" label="上级位置">
            <LocationTreeSelect disabled={editingLocation !== null} />
          </Form.Item>
          <Form.Item name="addressLine1" label="地址">
            <Input />
          </Form.Item>
          <Form.Item name="city" label="城市">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
