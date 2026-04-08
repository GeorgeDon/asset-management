export interface Category {
  id: string
  name: string
  code: string
  description?: string
  parentId?: string
  assetCount?: number
}

export const categories: Category[] = [
  {
    id: '1',
    name: 'Computers',
    code: 'CMP',
    description: 'Laptops, desktops, tablets',
  },
  {
    id: '2',
    name: 'Monitors',
    code: 'MON',
    description: 'Displays and monitors',
  },
  {
    id: '3',
    name: 'Peripherals',
    code: 'PRP',
    description: 'Keyboards, mice, headsets',
  },
  {
    id: '4',
    name: 'Workstations',
    code: 'WKS',
    description: 'High-performance computers',
  },
  {
    id: '5',
    name: 'Mobile Devices',
    code: 'MOB',
    description: 'Phones and tablets',
  },
  {
    id: '6',
    name: 'Furniture',
    code: 'FRN',
    description: 'Chairs, desks, cabinets',
  },
  {
    id: '7',
    name: 'Office Equipment',
    code: 'OFC',
    description: 'Printers, scanners, projectors',
  },
]
