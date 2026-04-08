import React, { useState, useEffect, useCallback } from 'react'
import { Tree, TreeSelect, Spin, message, Button, Space, Modal, Form, Input, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { TreeDataNode } from '../types'
import {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  CategoryTree,
  CategoryCreate,
  CategoryUpdate,
} from '../api/categories'

interface CategoryTreeSelectProps {
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  allowClear?: boolean
  disabled?: boolean
  treeDefaultExpandAll?: boolean
}

export const CategoryTreeSelect: React.FC<CategoryTreeSelectProps> = ({
  value,
  onChange,
  placeholder = '请选择分类',
  allowClear = true,
  disabled = false,
  treeDefaultExpandAll = true,
}) => {
  const [treeData, setTreeData] = useState<CategoryTree[]>([])
  const [loading, setLoading] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCategoryTree()
      setTreeData(data)
    } catch {
      message.error('获取分类失败')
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
      value: cat.id,
      children: cat.children?.length ? transformToTreeData(cat.children) : undefined,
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

interface CategoryTreeComponentProps {
  showActions?: boolean
  onRefresh?: () => void
}

export const CategoryTreeComponent: React.FC<CategoryTreeComponentProps> = ({
  showActions = true,
  onRefresh,
}) => {
  const [treeData, setTreeData] = useState<CategoryTree[]>([])
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryTree | null>(null)
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCategoryTree()
      setTreeData(data)
      setExpandedKeys(data.map((c) => c.id))
    } catch {
      message.error('获取分类失败')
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
      children: cat.children?.length ? transformToTreeData(cat.children) : undefined,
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

  const handleEdit = (category: CategoryTree) => {
    setEditingCategory(category)
    form.setFieldsValue({
      name: category.name,
      code: category.code,
      parentId: category.parentId,
      description: category.description,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id)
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
      const data: CategoryCreate | CategoryUpdate = {
        name: values.name as string,
        code: values.code as string,
        parentId: values.parentId as string | undefined,
        description: values.description as string | undefined,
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
      onRefresh?.()
    } catch (err: unknown) {
      const error = err as { message?: string }
      message.error(error?.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const renderTitle = (category: CategoryTree) => (
    <Space>
      <span>{category.name}</span>
      <span style={{ color: '#999', fontSize: 12 }}>({category.assetCount}件)</span>
      {showActions && (
        <Space size="small">
          <Button type="text" size="small" icon={<PlusOutlined />} onClick={() => {
            setEditingCategory(null)
            form.resetFields()
            form.setFieldsValue({ parentId: category.id })
            setModalOpen(true)
          }} />
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEdit(category)} />
          <Popconfirm
            title="确定删除？"
            description={category.assetCount > 0 ? `有 ${category.assetCount} 个资产关联` : undefined}
            onConfirm={() => handleDelete(category.id)}
            disabled={category.assetCount > 0}
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} disabled={category.assetCount > 0} />
          </Popconfirm>
        </Space>
      )}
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
            const category = findCategoryById(nodeData.key as string, treeData)
            return category ? renderTitle(category) : <span>{nodeData.title}</span>
          }}
        />
      )}

      <Modal
        title={editingCategory ? '编辑分类' : '新建分类'}
        open={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => { setModalOpen(false); setEditingCategory(null); form.resetFields(); }}
        confirmLoading={submitting}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="编码" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="parentId" label="上级分类">
            <CategoryTreeSelect disabled={editingCategory !== null} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
