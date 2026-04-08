import React, { useState } from 'react'
import {
  Card,
  Tree,
  Button,
  Space,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Empty,
  Tag,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import type { TreeDataNode } from '../types'
import PageHeader from '../assets/components/common/PageHeader'

interface LocationTreeNode {
  id: string
  name: string
  code: string
  parentId?: string
  address?: string
  latitude?: number
  longitude?: number
  description?: string
  assetCount: number
  children?: LocationTreeNode[]
}

const mockLocations: LocationTreeNode[] = [
  {
    id: 'loc-1',
    name: '总部办公楼',
    code: 'HQ',
    address: '北京市朝阳区建国路88号',
    latitude: 39.908,
    longitude: 116.45,
    assetCount: 3500,
    children: [
      {
        id: 'loc-1-1',
        name: '3层 301',
        code: 'HQ-3-301',
        parentId: 'loc-1',
        address: '总部办公楼 3层 301',
        assetCount: 120,
      },
      {
        id: 'loc-1-2',
        name: '3层 302',
        code: 'HQ-3-302',
        parentId: 'loc-1',
        address: '总部办公楼 3层 302',
        assetCount: 85,
      },
      {
        id: 'loc-1-3',
        name: '5层 会议室A',
        code: 'HQ-5-MTGA',
        parentId: 'loc-1',
        address: '总部办公楼 5层 会议室A',
        assetCount: 45,
      },
    ],
  },
  {
    id: 'loc-2',
    name: '研发中心',
    code: 'RD',
    address: '北京市海淀区中关村大街1号',
    latitude: 39.98,
    longitude: 116.31,
    assetCount: 2800,
    children: [
      {
        id: 'loc-2-1',
        name: '2层 开发部',
        code: 'RD-2-DEV',
        parentId: 'loc-2',
        address: '研发中心 2层 开发部',
        assetCount: 200,
      },
    ],
  },
  {
    id: 'loc-3',
    name: '仓库',
    code: 'STORE',
    address: '北京市通州区物流基地',
    latitude: 39.85,
    longitude: 116.65,
    assetCount: 4500,
    children: [
      {
        id: 'loc-3-1',
        name: 'A区',
        code: 'STORE-A',
        parentId: 'loc-3',
        assetCount: 2500,
      },
      {
        id: 'loc-3-2',
        name: 'B区',
        code: 'STORE-B',
        parentId: 'loc-3',
        assetCount: 2000,
      },
    ],
  },
  {
    id: 'loc-4',
    name: '生产基地',
    code: 'PROD',
    address: '天津市滨海新区工业园',
    latitude: 39.02,
    longitude: 117.72,
    assetCount: 1658,
  },
]

const LocationListPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<LocationTreeNode | null>(null)
  const [form] = Form.useForm()
  const [expandedKeys, setExpandedKeys] = useState<string[]>(['loc-1', 'loc-2', 'loc-3'])

  const transformToTreeData = (locations: LocationTreeNode[]): TreeDataNode[] => {
    return locations.map((loc) => ({
      key: loc.id,
      title: (
        <Space>
          <span>{loc.name}</span>
          {loc.latitude && loc.longitude && (
            <EnvironmentOutlined style={{ color: '#52c41a' }} />
          )}
          <span style={{ color: '#999', fontSize: 12 }}>({loc.assetCount}件)</span>
        </Space>
      ),
      children: loc.children ? transformToTreeData(loc.children) : undefined,
    }))
  }

  const handleEdit = (location: LocationTreeNode) => {
    setEditingLocation(location)
    form.setFieldsValue(location)
    setModalOpen(true)
  }

  const handleDelete = (id: string) => {
    message.success('删除成功')
  }

  const handleSubmit = (values: Partial<LocationTreeNode>) => {
    if (editingLocation) {
      message.success('更新成功')
    } else {
      message.success('创建成功')
    }
    setModalOpen(false)
    setEditingLocation(null)
    form.resetFields()
  }

  const treeData = transformToTreeData(mockLocations)

  return (
    <div>
      <PageHeader
        title="位置管理"
        subtitle="管理资产位置和地理信息"
        actions={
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
        }
      />

      <Card>
        {mockLocations.length === 0 ? (
          <Empty description="暂无位置" />
        ) : (
          <Tree
            showLine
            defaultExpandAll={false}
            expandedKeys={expandedKeys}
            onExpand={(keys) => setExpandedKeys(keys as string[])}
            treeData={treeData}
            titleRender={(nodeData) => {
              const location = mockLocations.find((l) => l.id === nodeData.key)
              const getLocationById = (id: string, list: LocationTreeNode[]): LocationTreeNode | null => {
                for (const loc of list) {
                  if (loc.id === id) return loc
                  if (loc.children) {
                    const found = getLocationById(id, loc.children)
                    if (found) return found
                  }
                }
                return null
              }
              const loc = location || (nodeData.key ? getLocationById(nodeData.key as string, mockLocations) : null)
              return (
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space direction="vertical" size={0}>
                    <Space>
                      <span>{loc?.name}</span>
                      <Tag>{loc?.code}</Tag>
                      {loc?.latitude && loc?.longitude && (
                        <Tag icon={<EnvironmentOutlined />} color="success">
                          {loc.latitude.toFixed(3)}, {loc.longitude.toFixed(3)}
                        </Tag>
                      )}
                    </Space>
                    {loc?.address && (
                      <span style={{ color: '#999', fontSize: 12 }}>{loc.address}</span>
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
                        setModalOpen(true)
                      }}
                    />
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (loc) handleEdit(loc)
                      }}
                    />
                    <Popconfirm
                      title="确定要删除该位置吗？"
                      description="如果位置下有资产，将无法删除"
                      onConfirm={(e) => {
                        e?.stopPropagation()
                        if (loc) handleDelete(loc.id)
                      }}
                      onCancel={(e) => e?.stopPropagation()}
                    >
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </Popconfirm>
                  </Space>
                </Space>
              )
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
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="位置名称" rules={[{ required: true }]}>
            <Input placeholder="请输入位置名称" />
          </Form.Item>
          <Form.Item name="code" label="位置编码" rules={[{ required: true }]}>
            <Input placeholder="如 HQ" />
          </Form.Item>
          <Form.Item name="parentId" label="上级位置">
            <TreeSelect
              placeholder="请选择上级位置"
              treeData={treeData}
              allowClear
            />
          </Form.Item>
          <Form.Item name="address" label="详细地址">
            <Input placeholder="请输入详细地址" />
          </Form.Item>
          <Form.Item name="coordinates" label="地理坐标">
            <Space>
              <Form.Item name="latitude" noStyle>
                <Input type="number" placeholder="纬度" style={{ width: 150 }} />
              </Form.Item>
              <span>-</span>
              <Form.Item name="longitude" noStyle>
                <Input type="number" placeholder="经度" style={{ width: 150 }} />
              </Form.Item>
              <Button>在地图上选择</Button>
            </Space>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入位置描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default LocationListPage
