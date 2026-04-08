import React from 'react'
import { Card, Button, Space, Tag, Popconfirm } from 'antd'
import { CloseCircleOutlined, ExportOutlined, TeamOutlined, DeleteOutlined } from '@ant-design/icons'

interface BatchActionBarProps {
  selectedCount: number
  onClear: () => void
  onBatchAssign: () => void
  onBatchExport: () => void
  onBatchDelete: () => void
}

const BatchActionBar: React.FC<BatchActionBarProps> = ({
  selectedCount,
  onClear,
  onBatchAssign,
  onBatchExport,
  onBatchDelete,
}) => {
  if (selectedCount === 0) return null

  return (
    <Card
      style={{
        marginBottom: 16,
        background: '#f0f5ff',
        border: '1px solid #adc6ff',
      }}
      styles={{ body: { padding: '12px 16px' } }}
    >
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Space>
          <Tag color="blue">{selectedCount} 项已选择</Tag>
          <Button type="link" size="small" icon={<CloseCircleOutlined />} onClick={onClear}>
            清除选择
          </Button>
        </Space>
        <Space>
          <Button icon={<TeamOutlined />} onClick={onBatchAssign}>
            批量分配
          </Button>
          <Button icon={<ExportOutlined />} onClick={onBatchExport}>
            批量导出
          </Button>
          <Popconfirm
            title="确定要删除选中的资产吗？"
            description="此操作不可撤销"
            onConfirm={onBatchDelete}
            okText="确定"
            cancelText="取消"
          >
            <Button danger icon={<DeleteOutlined />}>
              批量删除
            </Button>
          </Popconfirm>
        </Space>
      </Space>
    </Card>
  )
}

export default BatchActionBar
