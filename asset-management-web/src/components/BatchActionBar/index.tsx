import React from 'react'
import { Button, Space, Popconfirm, Badge } from 'antd'
import { DeleteOutlined, EditOutlined, ExportOutlined } from '@ant-design/icons'

interface BatchActionBarProps {
  selectedCount: number
  onDelete: () => void
  onUpdateStatus: () => void
  onExport: () => void
  onClearSelection?: () => void
}

export const BatchActionBar: React.FC<BatchActionBarProps> = ({
  selectedCount,
  onDelete,
  onUpdateStatus,
  onExport,
  onClearSelection,
}) => {
  if (selectedCount === 0) {
    return null
  }

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white shadow-lg rounded-lg p-4 z-50">
      <Space size="large" align="center">
        <Badge count={selectedCount} showZero color="#1890ff">
          <span className="text-gray-600">selected</span>
        </Badge>
        
        <Space>
          <Button
            type="primary"
            danger
            icon={<DeleteOutlined />}
            onClick={onDelete}
          >
            Delete
          </Button>
          
          <Button
            type="default"
            icon={<EditOutlined />}
            onClick={onUpdateStatus}
          >
            Update Status
          </Button>
          
          <Button
            type="default"
            icon={<ExportOutlined />}
            onClick={onExport}
          >
            Export
          </Button>
          
          {onClearSelection && (
            <Button type="text" onClick={onClearSelection}>
              Clear
            </Button>
          )}
        </Space>
      </Space>
    </div>
  )
}
