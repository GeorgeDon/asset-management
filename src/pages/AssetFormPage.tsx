import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  TreeSelect,
  Radio,
  Upload,
  Button,
  Space,
  Row,
  Col,
  message,
  Divider,
} from 'antd'
import { UploadOutlined, SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Asset } from '../types'
import PageHeader from '../assets/components/common/PageHeader'

const { TextArea } = Input

interface AssetFormPageProps {
  mode: 'create' | 'edit'
}

const mockAsset: Asset = {
  id: '1',
  code: 'AST-00001',
  name: 'Dell笔记本电脑 P5520',
  type: 'electronics',
  categoryId: 'cat-1',
  categoryName: '电子设备',
  serialNumber: 'SN2023DELL5520',
  brand: 'Dell',
  model: 'Precision P5520',
  description: 'Dell移动工作站',
  images: [],
  status: 'active',
  purchasePrice: 8999,
  purchaseDate: '2023-06-15',
  supplier: 'Dell官方旗舰店',
  warrantyExpiry: '2026-06-14',
  currentValue: 7500,
  locationId: 'loc-1',
  locationName: '总部办公楼 3层 301',
  createdAt: '2023-06-15 10:30:00',
  updatedAt: '2024-01-15 14:20:00',
}

const AssetFormPage: React.FC<AssetFormPageProps> = ({ mode }) => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form] = Form.useForm()
  const [selectedLocation, setSelectedLocation] = useState<string | undefined>()

  const { data: asset } = useQuery({
    queryKey: ['asset', id],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 500))
      return mockAsset
    },
    enabled: mode === 'edit' && !!id,
  })

  useEffect(() => {
    if (asset && mode === 'edit') {
      form.setFieldsValue({
        ...asset,
        purchaseDate: asset.purchaseDate ? undefined : undefined,
        warrantyExpiry: asset.warrantyExpiry ? undefined : undefined,
      })
    }
  }, [asset, mode, form])

  const createMutation = useMutation({
    mutationFn: async (values: Partial<Asset>) => {
      await new Promise((r) => setTimeout(r, 1000))
      return { success: true, id: Date.now().toString() }
    },
    onSuccess: (data) => {
      message.success('创建成功')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
      navigate(`/assets/${data.id}`)
    },
    onError: () => {
      message.error('创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (values: Partial<Asset>) => {
      await new Promise((r) => setTimeout(r, 1000))
      return { success: true }
    },
    onSuccess: () => {
      message.success('更新成功')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
      queryClient.invalidateQueries({ queryKey: ['asset', id] })
      navigate(`/assets/${id}`)
    },
    onError: () => {
      message.error('更新失败')
    },
  })

  const handleSubmit = (values: Partial<Asset>) => {
    if (mode === 'create') {
      createMutation.mutate(values)
    } else {
      updateMutation.mutate(values)
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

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

  return (
    <div>
      <PageHeader
        title={mode === 'create' ? '新建资产' : '编辑资产'}
        showBack
        backUrl={mode === 'create' ? '/assets' : `/assets/${id}`}
        actions={
          <Space>
            <Button onClick={() => (mode === 'create' ? navigate('/assets') : navigate(`/assets/${id}`))}>
              取消
            </Button>
            <Button type="primary" icon={<SaveOutlined />} loading={isPending} onClick={() => form.submit()}>
              保存
            </Button>
          </Space>
        }
      />

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Card title="基本信息" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label="资产名称"
                rules={[{ required: true, message: '请输入资产名称' }]}
              >
                <Input placeholder="请输入资产名称" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="code"
                label="资产编号"
                rules={[{ required: true, message: '请输入资产编号' }]}
              >
                <Input placeholder="如 AST-00001" disabled={mode === 'edit'} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="type"
                label="资产类型"
                rules={[{ required: true, message: '请选择资产类型' }]}
              >
                <Radio.Group>
                  <Radio.Button value="electronics">电子设备</Radio.Button>
                  <Radio.Button value="equipment">设备</Radio.Button>
                  <Radio.Button value="furniture">家具</Radio.Button>
                  <Radio.Button value="vehicle">车辆</Radio.Button>
                  <Radio.Button value="software">软件</Radio.Button>
                  <Radio.Button value="other">其他</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="categoryId"
                label="分类"
                rules={[{ required: true, message: '请选择分类' }]}
              >
                <TreeSelect
                  placeholder="请选择分类"
                  treeData={categoryTreeData}
                  treeDefaultExpandAll
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="brand" label="品牌">
                <Input placeholder="请输入品牌" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="model" label="型号">
                <Input placeholder="请输入型号" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="serialNumber" label="序列号">
                <Input placeholder="请输入序列号" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="description" label="描述">
                <TextArea rows={3} placeholder="请输入资产描述" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="images" label="图片上传">
                <Upload
                  action="/api/upload"
                  listType="picture-card"
                  maxCount={5}
                >
                  <div>
                    <UploadOutlined />
                    <div style={{ marginTop: 8 }}>上传图片</div>
                  </div>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="财务信息" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name="purchasePrice"
                label="购置价格"
                rules={[{ required: true, message: '请输入购置价格' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  prefix="¥"
                  placeholder="0.00"
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="purchaseDate" label="购置日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="warrantyExpiry" label="保修到期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="supplier" label="供应商">
                <Input placeholder="请输入供应商" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="depreciationMethod" label="折旧方法">
                <Select
                  placeholder="请选择折旧方法"
                  options={[
                    { label: '直线折旧法', value: 'straight_line' },
                    { label: '双倍余额递减法', value: 'declining' },
                    { label: '工作量法', value: 'units_of_production' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="位置信息">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="locationId"
                label="位置"
                rules={[{ required: true, message: '请选择位置' }]}
              >
                <TreeSelect
                  placeholder="请选择位置"
                  treeData={locationTreeData}
                  treeDefaultExpandAll
                  onChange={setSelectedLocation}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="building" label="建筑/区域">
                <Input placeholder="如 总部办公楼" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="floor" label="楼层">
                <Input placeholder="如 3层" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="room" label="房间号">
                <Input placeholder="如 301" />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </Form>
    </div>
  )
}

export default AssetFormPage
