import React from 'react'
import { Card, Row, Col, Input, Select, TreeSelect, Button, Space } from 'antd'
import { SearchOutlined, FilterOutlined, ReloadOutlined } from '@ant-design/icons'
import type { AssetFilters } from '../types'

const { Search } = Input

interface AssetFilterProps {
  filters: AssetFilters
  onFilterChange: (filters: AssetFilters) => void
  onReset: () => void
  categoryTreeData?: { value: string; title: string; children?: { value: string; title: string }[] }[]
  locationTreeData?: { value: string; title: string; children?: { value: string; title: string }[] }[]
}

const AssetFilter: React.FC<AssetFilterProps> = ({
  filters,
  onFilterChange,
  onReset,
  categoryTreeData = [],
  locationTreeData = [],
}) => {
  const handleSearchChange = (value: string) => {
    onFilterChange({ ...filters, search: value || undefined })
  }

  const handleStatusChange = (value: string[]) => {
    onFilterChange({ ...filters, status: value.length > 0 ? value : undefined })
  }

  const handleCategoryChange = (value: string) => {
    onFilterChange({ ...filters, categoryId: value || undefined })
  }

  const handleLocationChange = (value: string) => {
    onFilterChange({ ...filters, locationId: value || undefined })
  }

  return (
    <Card style={{ marginBottom: 16 }}>
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} sm={12} md={8} lg={6}>
          <Search
            placeholder="搜索资产名称/编号"
            prefix={<SearchOutlined />}
            allowClear
            value={filters.search || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
            onSearch={handleSearchChange}
          />
        </Col>
        <Col xs={24} sm={12} md={6} lg={4}>
          <Select
            placeholder="资产状态"
            style={{ width: '100%' }}
            allowClear
            mode="multiple"
            maxTagCount={1}
            value={filters.status || []}
            onChange={handleStatusChange}
            options={[
              { label: '使用中', value: 'active' },
              { label: '库存', value: 'in_storage' },
              { label: '维保中', value: 'maintenance' },
              { label: '已报废', value: 'retired' },
            ]}
          />
        </Col>
        <Col xs={24} sm={12} md={6} lg={4}>
          <TreeSelect
            placeholder="分类"
            style={{ width: '100%' }}
            allowClear
            value={filters.categoryId}
            onChange={handleCategoryChange}
            treeData={categoryTreeData}
          />
        </Col>
        <Col xs={24} sm={12} md={6} lg={4}>
          <TreeSelect
            placeholder="位置"
            style={{ width: '100%' }}
            allowClear
            value={filters.locationId}
            onChange={handleLocationChange}
            treeData={locationTreeData}
          />
        </Col>
        <Col xs={24} sm={12} md={6} lg={2}>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={onReset}>
              重置
            </Button>
          </Space>
        </Col>
      </Row>
    </Card>
  )
}

export default AssetFilter
