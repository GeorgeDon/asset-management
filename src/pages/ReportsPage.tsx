import React, { useState } from 'react'
import {
  Card,
  Row,
  Col,
  Segmented,
  DatePicker,
  Select,
  Table,
  Button,
  Space,
  Statistic,
  Typography,
  Dropdown,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  FilePdfOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  ExportOutlined,
  DownloadOutlined,
} from '@ant-design/icons'
import { Line, Bar, Pie } from '@ant-design/charts'
import PageHeader from '../assets/components/common/PageHeader'
import type { Asset } from '../types'

const { RangePicker } = DatePicker
const { Text } = Typography

type ReportType = 'summary' | 'depreciation' | 'assignment' | 'maintenance' | 'location'

const mockDepreciationData = [
  { name: '电子设备', originalValue: 50000000, currentValue: 35000000, depreciation: 15000000 },
  { name: '办公家具', originalValue: 8000000, currentValue: 6000000, depreciation: 2000000 },
  { name: '生产设备', originalValue: 30000000, currentValue: 18000000, depreciation: 12000000 },
  { name: '交通工具', originalValue: 15000000, currentValue: 9000000, depreciation: 6000000 },
]

const mockAssignmentData = [
  { name: '张三', department: '技术部', assetCount: 12, assetValue: 85000 },
  { name: '李四', department: '市场部', assetCount: 8, assetValue: 45000 },
  { name: '王五', department: '财务部', assetCount: 5, assetValue: 32000 },
  { name: '赵六', department: '行政部', assetCount: 15, assetValue: 120000 },
]

const mockLocationData = [
  { location: '总部办公楼', count: 3500, value: 25000000 },
  { location: '研发中心', count: 2800, value: 32000000 },
  { location: '仓库', count: 4500, value: 15000000 },
  { location: '生产基地', count: 1658, value: 13620000 },
]

const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState<ReportType>('summary')
  const [dateRange, setDateRange] = useState<[string, string] | undefined>()

  const exportMenuItems = [
    { key: 'pdf', icon: <FilePdfOutlined />, label: '导出为 PDF' },
    { key: 'excel', icon: <FileExcelOutlined />, label: '导出为 Excel' },
    { key: 'csv', icon: <FileTextOutlined />, label: '导出为 CSV' },
  ]

  const renderSummaryReport = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={8}>
        <Card>
          <Statistic title="资产总数" value={12458} suffix="件" />
        </Card>
      </Col>
      <Col xs={24} md={8}>
        <Card>
          <Statistic title="资产总价值" value={85620000} prefix="¥" precision={2} />
        </Card>
      </Col>
      <Col xs={24} md={8}>
        <Card>
          <Statistic title="本月新增" value={156} suffix="件" />
        </Card>
      </Col>
      <Col xs={24} lg={12}>
        <Card title="资产价值趋势">
          <Line
            data={[
              { month: '1月', value: 78000000 },
              { month: '2月', value: 79500000 },
              { month: '3月', value: 81000000 },
              { month: '4月', value: 82500000 },
              { month: '5月', value: 83800000 },
              { month: '6月', value: 85620000 },
            ]}
            xField="month"
            yField="value"
            smooth
            label={{ formatter: (v) => `¥${(v.value / 1000000).toFixed(1)}M` }}
            height={300}
          />
        </Card>
      </Col>
      <Col xs={24} lg={12}>
        <Card title="资产分类占比">
          <Pie
            data={[
              { type: '电子设备', value: 4520 },
              { type: '交通工具', value: 650 },
              { type: '办公家具', value: 2150 },
              { type: '生产设备', value: 1820 },
              { type: '其他', value: 318 },
            ]}
            angleField="value"
            colorField="type"
            radius={0.8}
            label={{ type: 'outer', content: '{percentage}' }}
            height={300}
          />
        </Card>
      </Col>
    </Row>
  )

  const renderDepreciationReport = () => {
    const columns: ColumnsType<typeof mockDepreciationData[0]> = [
      { title: '分类', dataIndex: 'name' },
      { title: '原值', dataIndex: 'originalValue', render: (v) => `¥${v.toLocaleString()}` },
      { title: '当前值', dataIndex: 'currentValue', render: (v) => `¥${v.toLocaleString()}` },
      { title: '累计折旧', dataIndex: 'depreciation', render: (v) => `¥${v.toLocaleString()}` },
      {
        title: '折旧率',
        render: (_, record) => `${((record.depreciation / record.originalValue) * 100).toFixed(1)}%`,
      },
    ]

    return (
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="折旧汇总">
            <Table
              columns={columns}
              dataSource={mockDepreciationData}
              rowKey="name"
              pagination={false}
            />
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="折旧趋势">
            <Line
              data={[
                { month: '1月', depreciation: 1200000 },
                { month: '2月', depreciation: 1350000 },
                { month: '3月', depreciation: 1280000 },
                { month: '4月', depreciation: 1420000 },
                { month: '5月', depreciation: 1380000 },
                { month: '6月', depreciation: 1450000 },
              ]}
              xField="month"
              yField="depreciation"
              smooth
              label={{ formatter: (v) => `¥${(v.value / 10000).toFixed(0)}万` }}
              height={300}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="折旧结构">
            <Pie
              data={mockDepreciationData.map((d) => ({ type: d.name, value: d.depreciation }))}
              angleField="value"
              colorField="type"
              radius={0.8}
              label={{ type: 'inner', content: '{percentage}' }}
              height={300}
            />
          </Card>
        </Col>
      </Row>
    )
  }

  const renderAssignmentReport = () => {
    const columns: ColumnsType<typeof mockAssignmentData[0]> = [
      { title: '姓名', dataIndex: 'name' },
      { title: '部门', dataIndex: 'department' },
      { title: '资产数量', dataIndex: 'assetCount' },
      { title: '资产价值', dataIndex: 'assetValue', render: (v) => `¥${v.toLocaleString()}` },
    ]

    return (
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="资产分配明细">
            <Table columns={columns} dataSource={mockAssignmentData} rowKey="name" pagination={false} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="未分配资产">
            <Statistic title="数量" value={1270} suffix="件" />
            <Button type="link" style={{ padding: 0, marginTop: 16 }}>
              查看详情
            </Button>
          </Card>
        </Col>
        <Col xs={24}>
          <Card title="部门资产分布">
            <Bar
              data={mockAssignmentData.map((d) => ({ department: d.department, count: d.assetCount }))}
              xField="count"
              yField="department"
              height={300}
            />
          </Card>
        </Col>
      </Row>
    )
  }

  const renderMaintenanceReport = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic title="本月维保次数" value={45} />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic title="维保费用" value={28500} prefix="¥" />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic title="计划中维保" value={12} suffix="项" />
        </Card>
      </Col>
      <Col xs={24}>
        <Card title="维保记录">
          <Bar
            data={[
              { month: '1月', preventive: 15, corrective: 5 },
              { month: '2月', preventive: 18, corrective: 3 },
              { month: '3月', preventive: 20, corrective: 7 },
              { month: '4月', preventive: 22, corrective: 4 },
              { month: '5月', preventive: 19, corrective: 6 },
              { month: '6月', preventive: 25, corrective: 8 },
            ]}
            xField="month"
            yField="preventive"
            seriesField="type"
            isGroup
            height={300}
          />
        </Card>
      </Col>
    </Row>
  )

  const renderLocationReport = () => {
    const columns: ColumnsType<typeof mockLocationData[0]> = [
      { title: '位置', dataIndex: 'location' },
      { title: '资产数量', dataIndex: 'count' },
      { title: '资产价值', dataIndex: 'value', render: (v) => `¥${v.toLocaleString()}` },
      {
        title: '占比',
        render: (_, record) => `${((record.value / mockLocationData.reduce((s, d) => s + d.value, 0)) * 100).toFixed(1)}%`,
      },
    ]

    return (
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="位置分布">
            <Table columns={columns} dataSource={mockLocationData} rowKey="location" pagination={false} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="资产数量分布">
            <Bar
              data={mockLocationData.map((d) => ({ location: d.location, count: d.count }))}
              xField="count"
              yField="location"
              height={300}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="资产价值分布">
            <Bar
              data={mockLocationData.map((d) => ({ location: d.location, value: d.value / 1000000 }))}
              xField="value"
              yField="location"
              label={{ formatter: (v) => `¥${v.value.toFixed(1)}M` }}
              height={300}
            />
          </Card>
        </Col>
      </Row>
    )
  }

  const renderReport = () => {
    switch (reportType) {
      case 'summary':
        return renderSummaryReport()
      case 'depreciation':
        return renderDepreciationReport()
      case 'assignment':
        return renderAssignmentReport()
      case 'maintenance':
        return renderMaintenanceReport()
      case 'location':
        return renderLocationReport()
      default:
        return null
    }
  }

  return (
    <div>
      <PageHeader
        title="报表中心"
        subtitle="查看和导出各类资产报表"
        actions={
          <Dropdown menu={{ items: exportMenuItems }} trigger={['click']}>
            <Button icon={<ExportOutlined />}>导出</Button>
          </Dropdown>
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
          <Segmented
            value={reportType}
            onChange={(v) => setReportType(v as ReportType)}
            options={[
              { label: '综合报表', value: 'summary' },
              { label: '折旧报表', value: 'depreciation' },
              { label: '分配报表', value: 'assignment' },
              { label: '维保报表', value: 'maintenance' },
              { label: '位置报表', value: 'location' },
            ]}
          />
          <Space>
            <RangePicker onChange={(dates) => setDateRange(dates as [string, string])} />
            <Select
              placeholder="位置"
              style={{ width: 150 }}
              allowClear
              options={[
                { label: '总部办公楼', value: 'loc-1' },
                { label: '研发中心', value: 'loc-2' },
                { label: '仓库', value: 'loc-3' },
              ]}
            />
            <Select
              placeholder="分类"
              style={{ width: 150 }}
              allowClear
              options={[
                { label: '电子设备', value: 'cat-1' },
                { label: '交通工具', value: 'cat-2' },
                { label: '办公家具', value: 'cat-3' },
              ]}
            />
          </Space>
        </Space>
      </Card>

      {renderReport()}
    </div>
  )
}

export default ReportsPage
