import React, { useState } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  Avatar,
  Tag,
  Modal,
  Form,
  Radio,
  message,
  Dropdown,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { MenuProps } from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { User } from '../types'
import PageHeader from '../assets/components/common/PageHeader'

const mockUsers: User[] = [
  { id: '1', name: '张三', email: 'zhangsan@company.com', role: 'manager', department: '技术部', status: 'active', lastLogin: '2024-01-15 14:30', createdAt: '2023-01-01', updatedAt: '2024-01-15' },
  { id: '2', name: '李四', email: 'lisi@company.com', role: 'user', department: '市场部', status: 'active', lastLogin: '2024-01-15 10:20', createdAt: '2023-02-15', updatedAt: '2024-01-15' },
  { id: '3', name: '王五', email: 'wangwu@company.com', role: 'user', department: '财务部', status: 'active', lastLogin: '2024-01-14 16:45', createdAt: '2023-03-20', updatedAt: '2024-01-14' },
  { id: '4', name: '赵六', email: 'zhaoliu@company.com', role: 'admin', department: '行政部', status: 'active', lastLogin: '2024-01-15 09:00', createdAt: '2022-06-01', updatedAt: '2024-01-15' },
  { id: '5', name: '钱七', email: 'qianqi@company.com', role: 'viewer', department: '采购部', status: 'inactive', lastLogin: '2024-01-10 11:30', createdAt: '2023-05-10', updatedAt: '2024-01-10' },
]

const roleMap = {
  admin: { color: 'red', text: '管理员' },
  manager: { color: 'purple', text: '经理' },
  user: { color: 'blue', text: '普通用户' },
  viewer: { color: 'default', text: '访客' },
}

const UserListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form] = Form.useForm()
  const [filters, setFilters] = useState({ search: '', role: '', status: '' })

  const { data: users = mockUsers, isLoading } = useQuery({
    queryKey: ['users', filters],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 500))
      return mockUsers
    },
  })

  const createMutation = useMutation({
    mutationFn: async (values: Partial<User>) => {
      await new Promise((r) => setTimeout(r, 500))
      return { success: true }
    },
    onSuccess: () => {
      message.success('创建成功')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
      form.resetFields()
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (values: Partial<User>) => {
      await new Promise((r) => setTimeout(r, 500))
      return { success: true }
    },
    onSuccess: () => {
      message.success('更新成功')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
      setEditingUser(null)
      form.resetFields()
    },
  })

  const handleEdit = (user: User) => {
    setEditingUser(user)
    form.setFieldsValue(user)
    setModalOpen(true)
  }

  const handleSubmit = (values: Partial<User>) => {
    if (editingUser) {
      updateMutation.mutate(values)
    } else {
      createMutation.mutate(values)
    }
  }

  const columns: ColumnsType<User> = [
    {
      title: '用户',
      key: 'user',
      render: (_, record) => (
        <Space>
          <Avatar style={{ backgroundColor: '#1890ff' }}>{record.name[0]}</Avatar>
          <Space direction="vertical" size={0}>
            <span>{record.name}</span>
            <span style={{ color: '#999', fontSize: 12 }}>{record.email}</span>
          </Space>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      render: (role: keyof typeof roleMap) => (
        <Tag color={roleMap[role].color}>{roleMap[role].text}</Tag>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {status === 'active' ? '活跃' : '停用'}
        </Tag>
      ),
    },
    {
      title: '最后登录',
      dataIndex: 'lastLogin',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => {
        const items: MenuProps['items'] = [
          { key: 'edit', icon: <EditOutlined />, label: '编辑', onClick: () => handleEdit(record) },
          { key: 'permissions', label: '权限设置' },
          { type: 'divider' },
          { key: 'deactivate', label: record.status === 'active' ? '停用' : '启用', danger: record.status === 'active' },
        ]
        return (
          <Space>
            <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
            <Dropdown menu={{ items }} trigger={['click']}>
              <Button type="text" size="small" icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        )
      },
    },
  ]

  return (
    <div>
      <PageHeader
        title="用户管理"
        subtitle="管理平台用户和权限"
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingUser(null)
              form.resetFields()
              setModalOpen(true)
            }}
          >
            邀请用户
          </Button>
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索用户"
            prefix={<SearchOutlined />}
            style={{ width: 200 }}
            allowClear
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <Select
            placeholder="角色"
            style={{ width: 120 }}
            allowClear
            options={[
              { label: '管理员', value: 'admin' },
              { label: '经理', value: 'manager' },
              { label: '普通用户', value: 'user' },
              { label: '访客', value: 'viewer' },
            ]}
            onChange={(value) => setFilters({ ...filters, role: value || '' })}
          />
          <Select
            placeholder="状态"
            style={{ width: 100 }}
            allowClear
            options={[
              { label: '活跃', value: 'active' },
              { label: '停用', value: 'inactive' },
            ]}
            onChange={(value) => setFilters({ ...filters, status: value || '' })}
          />
        </Space>
      </Card>

      <Card>
        <Table columns={columns} dataSource={users} rowKey="id" loading={isLoading} />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '邀请用户'}
        open={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalOpen(false)
          setEditingUser(null)
          form.resetFields()
        }}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true }]}>
            <Radio.Group>
              <Radio.Button value="admin">管理员</Radio.Button>
              <Radio.Button value="manager">经理</Radio.Button>
              <Radio.Button value="user">普通用户</Radio.Button>
              <Radio.Button value="viewer">访客</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="department" label="部门">
            <Select
              placeholder="请选择部门"
              options={[
                { label: '技术部', value: '技术部' },
                { label: '市场部', value: '市场部' },
                { label: '财务部', value: '财务部' },
                { label: '行政部', value: '行政部' },
                { label: '采购部', value: '采购部' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserListPage
