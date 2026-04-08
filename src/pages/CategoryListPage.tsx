import React, { useState, useEffect, useCallback } from 'react'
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
  TreeSelect,
  Spin,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import type { TreeDataNode } from '../types'
import PageHeader from '../assets/components/common/PageHeader'
import {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  CategoryTree,
  CategoryCreate,
  CategoryUpdate,
} from '../api/categories'

const CategoryListPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryTree | null>(null)
  const [form] = Form.useForm()
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])
  const [treeData, setTreeData] = useState<CategoryTree[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCategoryTree()
      setTreeData(data)
      const rootKeys = data.map((c) => c.id)
      setExpandedKeys(rootKeys)
    } catch (err) {
      message.error('获取分类列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTree()
  }, [fetchTree])

  const transformToTreeData = (categories: CategoryTree[]): TreeDataNode[] => {
    return categories.map((cat) => ({
      key: cat.id,
      title: cat.name,
      data: cat,
      children: cat.children && cat.children.length > 0 ? transformToTreeData(cat.children) : undefined,
    }))
  }

  const findCategoryById = (id: string, categories: CategoryTree[]): CategoryTree | null => {
    for (const cat of categories) {
      if (cat.id === id) return cat
      if (cat.children) {
        const found = findCategoryById(id, cat.children)
        if (found) return found
      }
    }
    return null
  }

  const getAllCategoryIds = (categories: CategoryTree[]): string[] => {
    const ids: string[] = []
    const collect = (cats: CategoryTree[]) => {
      for (const cat of cats) {
        ids.push(cat.id)
        if (cat.children) collect(cat.children)
      }
    }
    collect(categories)
    return ids
  }

  const handleEdit = (category: CategoryTree) => {
    setEditingCategory(category)
    form.setFieldsValue({
      name: category.name,
      code: category.code,
      parentId: category.parentId,
      description: category.description,
      icon: category.icon,
      color: category.color,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id)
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
      const data: CategoryCreate | CategoryUpdate = {
        name: values.name as string,
        code: values.code as string,
        parentId: values.parentId as string | undefined,
        description: values.description as string | undefined,
        icon: values.icon as string | undefined,
        color: values.color as string | undefined,
      }

      if (editingCategory) {
        await updateCategory(editingCategory.id, data)
        message.success('更新成功')
      } else {
        await createCategory(data)
        message.success('创建成功')
      }
      setModalOpen(false)
      setEditingCategory(null)
      form.resetFields()
      fetchTree()
    } catch (err: unknown) {
      const error = err as { message?: string }
      message.error(error?.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const renderTreeTitle = (category: CategoryTree) => {
    return (
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Space>
          <span>{category.name}</span>
          <Tag>{category.code}</Tag>
          <span style={{ color: '#999', fontSize: 12 }}>({category.assetCount}件)</span>
        </Space>
        <Space>
          <Button
            type="text"
            size="small"
            icon={<PlusOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              setEditingCategory(null)
              form.resetFields()
              form.setFieldsValue({ parentId: category.id })
              setModalOpen(true)
            }}
          />
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              handleEdit(category)
            }}
          />
          <Popconfirm
            title="确定要删除该分类吗？"
            description={category.assetCount > 0 ? `该分类下有 ${category.assetCount} 个资产，无法删除` : '如果分类下有资产，将无法删除'}
            onConfirm={(e) => {
              e?.stopPropagation()
              handleDelete(category.id)
            }}
            onCancel={(e) => e?.stopPropagation()}
            okButtonProps={{ disabled: category.assetCount > 0 }}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => e.stopPropagation()}
              disabled={category.assetCount > 0}
            />
          </Popconfirm>
        </Space>
      </Space>
    )
  }

  const allCategoryIds = getAllCategoryIds(treeData)

  return (
    <div>
      <PageHeader
        title="分类管理"
        subtitle="管理资产分类结构"
        actions={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchTree}>
              刷新
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingCategory(null)
                form.resetFields()
                setModalOpen(true)
              }}
            >
              新建分类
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
          <Empty description="暂无分类" />
        ) : (
          <Tree
            showLine
            expandedKeys={expandedKeys}
            onExpand={(keys) => setExpandedKeys(keys as string[])}
            treeData={transformToTreeData(treeData)}
            titleRender={(nodeData) => {
              const category = findCategoryById(nodeData.key as string, treeData)
              if (!category) return <span>{nodeData.title}</span>
              return renderTreeTitle(category)
            }}
          />
        )}
      </Card>

      <Modal
        title={editingCategory ? '编辑分类' : '新建分类'}
        open={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalOpen(false)
          setEditingCategory(null)
          form.resetFields()
        }}
        confirmLoading={submitting}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="分类名称" rules={[{ required: true, message: '请输入分类名称' }]}>
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          <Form.Item name="code" label="分类编码" rules={[{ required: true, message: '请输入分类编码' }]}>
            <Input placeholder="如 ELEC" />
          </Form.Item>
          <Form.Item name="parentId" label="上级分类">
            <TreeSelect
              placeholder="请选择上级分类"
              treeData={transformToTreeData(treeData)}
              allowClear
              treeDefaultExpandAll
              disabled={editingCategory !== null}
            />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入分类描述" />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Input placeholder="图标名称" />
          </Form.Item>
          <Form.Item name="color" label="颜色">
            <Input type="color" placeholder="#000000" style={{ width: 100 }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default CategoryListPage
