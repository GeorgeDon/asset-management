# Asset Management Platform - UI/UX Design Specification

## 技术栈
- **Frontend Framework**: React 18 + TypeScript
- **UI Library**: Ant Design 5.x
- **State Management**: Zustand (全局状态) + React Query (服务器状态)
- **Routing**: React Router 6
- **Charts**: @ant-design/charts
- **Forms**: React Hook Form + Zod
- **Icons**: @ant-design/icons

---

## 1. 路由结构设计

```
/login                           -> LoginPage (公开)
/dashboard                       -> DashboardPage (需认证)
/assets                          -> AssetListPage (需认证)
/assets/new                      -> AssetFormPage (新建)
/assets/:id                      -> AssetDetailPage (详情)
/assets/:id/edit                 -> AssetFormPage (编辑)
/categories                      -> CategoryListPage (需认证)
/locations                       -> LocationListPage (需认证)
/users                           -> UserListPage (需认证)
/reports                         -> ReportsPage (需认证)
```

### 路由守卫设计
```typescript
// AuthRoute: 检查登录状态，未登录重定向到 /login
// AdminRoute: 检查管理员权限
```

---

## 2. 页面组件结构

### 2.1 LoginPage `/login`

```
LoginPage
├── LoginForm
│   ├── UsernameInput (Form.Item)
│   ├── PasswordInput (Form.Item)
│   ├── RememberMeSwitch (Switch)
│   └── SubmitButton (Button)
└── Background decoration
```

**状态管理**:
- `useAuthStore`: 存储登录状态、用户信息、token
- `persist: localStorage` 记住登录

---

### 2.2 MainLayout 主布局框架

```
MainLayout
├── Header (TopNav)
│   ├── Logo (Link to /dashboard)
│   ├── GlobalSearch (AutoComplete)
│   ├── NotificationBell (Badge + Dropdown)
│   │   └── NotificationList
│   └── UserAvatar (Dropdown)
│       ├── ProfileMenu
│       ├── SettingsMenu
│       └── LogoutButton
├── Sider (SideNav)
│   └── Menu (Menu component)
│       ├── Dashboard
│       ├── Assets
│       │   ├── All Assets
│       │   ├── New Asset
│       │   ├── Categories
│       │   └── Locations
│       ├── Users
│       └── Reports
└── Content
    └── <Outlet /> (子路由渲染)
```

**状态管理**:
- `useLayoutStore`: 侧边栏折叠状态、主题设置
- `useAuthStore`: 用户信息、权限

---

### 2.3 DashboardPage `/dashboard`

```
DashboardPage
├── PageHeader (PageTitle + Actions)
├── StatsCards (Row)
│   ├── TotalAssetsCard (StatCard)
│   ├── ActiveAssetsCard (StatCard)
│   ├── MaintenanceCard (StatCard)
│   └── RetiredCard (StatCard)
├── ChartsRow (Row)
│   ├── StatusPieChart (Pie)
│   │   └── 数据: assetStatusDistribution
│   └── TrendLineChart (Line)
│       └── 数据: assetTrendData (时间序列)
├── SecondChartsRow (Row)
│   ├── CategoryBarChart (Bar)
│   │   └── 数据: categoryDistribution
│   └── RecentActivityList (List)
│       └── 数据: recentOperations (分页)
└── PendingTasksCol (Col)
    └── PendingTasksCard
        ├── TaskItem × n
        └── ViewAllLink
```

**数据获取 (React Query)**:
```typescript
// 仪表盘概览数据
useQuery(['dashboard', 'overview'], fetchDashboardOverview)
// 资产趋势
useQuery(['dashboard', 'trend'], fetchAssetTrend, { enabled: !!dateRange })
// 待处理事项
useQuery(['dashboard', 'pending'], fetchPendingTasks)
```

---

### 2.4 AssetListPage `/assets`

```
AssetListPage
├── PageHeader
│   ├── Title
│   └── CreateButton (Button) -> /assets/new
├── FilterBar (Card)
│   ├── TypeSelect (Select)
│   ├── StatusSelect (Select)
│   ├── LocationTreeSelect (TreeSelect)
│   ├── CategoryCascader (Cascader)
│   ├── DateRangePicker (RangePicker)
│   ├── SearchInput (Input.Search)
│   ├── ResetButton (Button)
│   └── ExportButton (Button)
├── BatchActionBar (显示条件: selectedRowKeys.length > 0)
│   ├── SelectedCount (Tag)
│   ├── BatchAssignButton
│   ├── BatchStatusButton
│   ├── BatchExportButton
│   └── CancelButton
├── AssetTable
│   ├── Columns
│   │   ├── Checkbox (rowSelection)
│   │   ├── AssetName (Link to /assets/:id)
│   │   ├── AssetCode (Tag)
│   │   ├── Type (Tag)
│   │   ├── Status (Badge)
│   │   ├── Location (Text)
│   │   ├── Category (Text)
│   │   ├── AssignedTo (Avatar + Name)
│   │   ├── LastUpdated (Text)
│   │   └── Actions (ButtonGroup)
│   └── Pagination
└── CreateAssetFloatButton (FloatButton) -> /assets/new
```

**状态管理**:
- `useAssetListStore`: 筛选条件、排序、分页状态 (URL 同步)
- React Query: `useAssets(params)` 服务器数据

---

### 2.5 AssetDetailPage `/assets/:id`

```
AssetDetailPage
├── PageHeader
│   ├── Breadcrumb
│   ├── Title (Asset Name + Code)
│   ├── StatusBadge
│   └── ActionButtons (Edit, Delete, Assign)
├── AssetInfoCard (Descriptions)
│   ├── 基本信息
│   │   ├── AssetCode
│   │   ├── Name
│   │   ├── Type
│   │   ├── Category (Link)
│   │   ├── SerialNumber
│   │   ├── PurchaseDate
│   │   └── Description
│   ├── 财务信息
│   │   ├── PurchasePrice
│   │   ├── CurrentValue
│   │   ├── Depreciation
│   │   └── Supplier
│   ├── 位置信息
│   │   ├── Location (Link)
│   │   ├── Building
│   │   ├── Floor
│   │   └── Room
│   └── 分配信息
│       ├── AssignedTo (Avatar)
│       ├── AssignmentDate
│       └── ExpectedReturn
├── Tabs (Tabs)
│   ├── AssignmentHistory (Timeline)
│   │   └── HistoryItem × n
│   ├── MaintenanceRecords (Table)
│   │   ├── Date
│   │   ├── Type
│   │   ├── Description
│   │   ├── Cost
│   │   └── Technician
│   ├── ChangeLog (Table)
│   │   ├── Timestamp
│   │   ├── User
│   │   ├── Field
│   │   ├── OldValue
│   │   └── NewValue
│   └── Documents (Upload list)
└── RelatedAssetsCard (可选)
```

**数据获取**:
```typescript
useQuery(['asset', id], () => fetchAssetById(id))
useQuery(['asset', id, 'assignments'], () => fetchAssignments(id))
useQuery(['asset', id, 'maintenance'], () => fetchMaintenanceRecords(id))
useQuery(['asset', id, 'changes'], () => fetchChangeLog(id))
```

---

### 2.6 AssetFormPage `/assets/new` & `/assets/:id/edit`

```
AssetFormPage
├── PageHeader
│   ├── Title (New Asset / Edit Asset)
│   └── CancelButton
└── Form (Form component with steps or tabs)
    ├── BasicInfoStep (Card)
    │   ├── NameInput (Form.Item)
    │   ├── TypeSelect (Radio.Group)
    │   ├── CategoryTreeSelect (TreeSelect)
    │   ├── SerialNumberInput
    │   ├── BrandInput
    │   ├── ModelInput
    │   ├── DescriptionTextArea
    │   └── ImageUpload (Upload.Dragger)
    ├── FinancialInfoStep (Card)
    │   ├── PurchasePriceInput (InputNumber)
    │   ├── PurchaseDatePicker (DatePicker)
    │   ├── SupplierInput
    │   ├── WarrantyExpiryDatePicker
    │   └── DepreciationMethodSelect
    ├── LocationStep (Card)
    │   ├── LocationTreeSelect
    │   ├── BuildingInput
    │   ├── FloorInput
    │   └── RoomInput
    └── AssignmentStep (可选) (Card)
        ├── AssignToSelect (Select with search)
        ├── AssignmentDatePicker
        └── ExpectedReturnDatePicker
```

**表单验证 (Zod schema)**:
```typescript
const assetSchema = z.object({
  name: z.string().min(1, '名称必填'),
  type: z.enum(['equipment', 'furniture', 'vehicle', 'electronics', 'software']),
  categoryId: z.string().min(1, '分类必选'),
  serialNumber: z.string(),
  purchasePrice: z.number().min(0),
  locationId: z.string().min(1, '位置必选'),
})
```

**状态管理**:
- React Hook Form: 表单状态
- `useMutation`: 提交数据到服务器
- `queryClient.invalidateQueries`: 提交成功后刷新列表

---

### 2.7 CategoryListPage `/categories`

```
CategoryListPage
├── PageHeader
│   ├── Title
│   └── CreateButton (Button)
├── CategoryTree
│   ├── TreeNode × n
│   │   ├── Title (Name)
│   │   ├── Count (Asset count)
│   │   ├── Actions (Edit, Delete, Add Child)
│   │   └── Expand/Collapse
│   └── DragHandle (for reordering)
├── CreateModal (Modal)
│   ├── ParentCategorySelect (TreeSelect)
│   ├── NameInput
│   ├── CodeInput
│   ├── DescriptionTextArea
│   └── IconSelect
└── EditModal (Modal) (same as Create)
```

**数据操作**:
```typescript
useQuery(['categories'], fetchCategories) // 带树形结构
useMutation(createCategory)
useMutation(updateCategory)
useMutation(deleteCategory) // 软删除
useMutation(reorderCategories) // 拖拽排序
```

---

### 2.8 LocationListPage `/locations`

```
LocationListPage
├── PageHeader
│   ├── Title
│   └── CreateButton
├── LocationTree
│   ├── TreeNode × n
│   │   ├── Title (Name + GeoIcon if has coordinates)
│   │   ├── Address
│   │   ├── AssetCount
│   │   └── Actions (Edit, Delete, Add Child, View on Map)
│   └── DragHandle
├── CreateModal (Modal)
│   ├── ParentLocationSelect
│   ├── NameInput
│   ├── AddressInput
│   ├── MapPicker (点击选择坐标)
│   ├── CoordinatesDisplay (Lat, Lng)
│   └── DescriptionTextArea
└── EditModal (Modal)
```

**状态管理**:
- `useLocationStore`: 展开的节点、选中的节点

---

### 2.9 UserListPage `/users`

```
UserListPage
├── PageHeader
│   ├── Title
│   └── InviteUserButton
├── FilterBar
│   ├── RoleSelect
│   ├── StatusSelect
│   ├── DepartmentSelect
│   └── SearchInput
├── UserTable
│   ├── Columns
│   │   ├── Avatar (Avatar)
│   │   ├── Name
│   │   ├── Email
│   │   ├── Role (Tag)
│   │   ├── Department
│   │   ├── Status (Badge)
│   │   ├── LastLogin
│   │   └── Actions (Edit, Permissions, Deactivate)
│   └── Pagination
└── UserFormModal
    ├── BasicInfo (Name, Email, Phone)
    ├── RoleSelect (Radio.Group)
    ├── DepartmentSelect
    └── AvatarUpload
```

**角色权限**:
```typescript
type Role = 'admin' | 'manager' | 'user' | 'viewer'

const permissions = {
  admin: ['*'], // 所有权限
  manager: ['assets:*', 'categories:*', 'reports:read'],
  user: ['assets:read', 'assets:create', 'reports:read'],
  viewer: ['assets:read', 'reports:read'],
}
```

---

### 2.10 ReportsPage `/reports`

```
ReportsPage
├── PageHeader
│   ├── Title
│   └── ExportDropdown (PDF, Excel, CSV)
├── ReportTypeSelector (Segmented)
│   ├── SummaryReport
│   ├── DepreciationReport
│   ├── AssignmentReport
│   ├── MaintenanceReport
│   └── LocationReport
├── FilterCard
│   ├── DateRangePicker
│   ├── LocationTreeSelect
│   ├── CategorySelect
│   └── ApplyButton
├── ReportView (根据类型切换)
│   ├── SummaryReport
│   │   ├── TotalAssetsValue
│   │   ├── AssetCountByStatus
│   │   ├── TopCategories (Table)
│   │   └── RecentTrends (Chart)
│   ├── DepreciationReport
│   │   ├── DepreciationTable
│   │   │   ├── AssetName
│   │   │   ├── OriginalValue
│   │   │   ├── CurrentValue
│   │   │   ├── DepreciationAmount
│   │   │   └── DepreciationRate
│   │   └── DepreciationChart
│   ├── AssignmentReport
│   │   ├── AssignmentTable
│   │   └── UnassignedAssetsList
│   ├── MaintenanceReport
│   │   ├── MaintenanceCostSummary
│   │   ├── UpcomingMaintenance
│   │   └── MaintenanceHistoryTable
│   └── LocationReport
│       ├── AssetsByLocation (TreeMap)
│       └── LocationUtilization (Bar)
└── Pagination (if needed)
```

---

## 3. 全局状态管理方案

### Zustand Stores

```typescript
// authStore - 认证状态
interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (credentials) => Promise<void>
  logout: () => void
}

// layoutStore - 布局状态
interface LayoutStore {
  siderCollapsed: boolean
  selectedKeys: string[]
  toggleSider: () => void
  setSelectedKeys: (keys: string[]) => void
}

// assetFilterStore - 资产列表筛选状态 (URL同步)
interface AssetFilterStore {
  filters: AssetFilters
  setFilters: (filters: AssetFilters) => void
  resetFilters: () => void
  sortConfig: SortConfig
  setSortConfig: (config: SortConfig) => void
}
```

### React Query 缓存策略

```typescript
// 缓存配置
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5分钟
      cacheTime: 30 * 60 * 1000, // 30分钟
      retry: 1,
    },
  },
})

// Query Keys 规范
const queryKeys = {
  auth: ['auth'],
  user: ['user'],
  dashboard: {
    all: ['dashboard'],
    overview: ['dashboard', 'overview'],
    trend: ['dashboard', 'trend'],
    pending: ['dashboard', 'pending'],
  },
  assets: {
    all: ['assets'],
    list: (params) => ['assets', 'list', params],
    detail: (id) => ['assets', id],
    assignments: (id) => ['assets', id, 'assignments'],
  },
  categories: ['categories'],
  locations: ['locations'],
  users: {
    all: ['users'],
    list: (params) => ['users', 'list', params],
  },
  reports: ['reports'],
}
```

---

## 4. 组件目录结构

```
src/
├── assets/
│   └── components/
│       ├── charts/
│       │   ├── StatusPieChart.tsx
│       │   ├── TrendLineChart.tsx
│       │   ├── CategoryBarChart.tsx
│       │   └── AssetValueChart.tsx
│       ├── forms/
│       │   ├── AssetForm.tsx
│       │   ├── CategoryForm.tsx
│       │   ├── LocationForm.tsx
│       │   └── UserForm.tsx
│       ├── tables/
│       │   ├── AssetTable.tsx
│       │   ├── CategoryTable.tsx
│       │   └── UserTable.tsx
│       └── common/
│           ├── FilterBar.tsx
│           ├── BatchActionBar.tsx
│           ├── StatCard.tsx
│           ├── PageHeader.tsx
│           └── TreeNodeActions.tsx
├── layouts/
│   ├── MainLayout.tsx
│   ├── AuthLayout.tsx
│   └── BlankLayout.tsx
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── AssetListPage.tsx
│   ├── AssetDetailPage.tsx
│   ├── AssetFormPage.tsx
│   ├── CategoryListPage.tsx
│   ├── LocationListPage.tsx
│   ├── UserListPage.tsx
│   └── ReportsPage.tsx
├── routes/
│   ├── index.tsx
│   ├── PrivateRoute.tsx
│   └── routeConfig.tsx
├── stores/
│   ├── authStore.ts
│   ├── layoutStore.ts
│   └── assetFilterStore.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useAssets.ts
│   ├── useCategories.ts
│   └── usePermissions.ts
├── services/
│   ├── api.ts
│   ├── authService.ts
│   ├── assetService.ts
│   ├── categoryService.ts
│   ├── locationService.ts
│   └── userService.ts
├── types/
│   ├── asset.ts
│   ├── category.ts
│   ├── location.ts
│   ├── user.ts
│   └── index.ts
└── utils/
    ├── permissions.ts
    ├── formatters.ts
    └── validators.ts
```

---

## 5. 数据流向图

### 资产列表 -> 新建资产 -> 返回列表

```
AssetListPage
     │
     │ 点击"新建资产"按钮
     ▼
Router: /assets/new
     │
     │ 填写表单，提交
     ▼
AssetFormPage
     │
     │ useMutation(createAsset)
     ▼
API: POST /api/assets
     │
     │ 成功
     ▼
queryClient.invalidateQueries(['assets'])
     │
     │ 刷新列表数据
     ▼
Router: /assets (返回列表)
     │
     │ 自动展示新数据
     ▼
AssetListPage (重新渲染)
```

### 筛选 -> 列表 -> 详情

```
FilterBar
     │
     │ setFilters(filterState)
     ▼
URL: /assets?type=electronics&status=active&page=1
     │
     │ URL变化触发
     ▼
useAssetsSearchParams (从URL解析)
     │
     │ useQuery(['assets', 'list', params])
     ▼
API: GET /api/assets?type=electronics&status=active&page=1
     │
     │ 返回分页数据
     ▼
AssetTable (展示数据)
     │
     │ 点击某行"查看详情"
     ▼
Router: /assets/:id
     │
     │ useQuery(['asset', id])
     ▼
API: GET /api/assets/:id
     │
     │ 返回完整资产信息
     ▼
AssetDetailPage
```

---

## 6. 权限控制

```typescript
// 权限检查 Hook
function usePermission(action: string, resource: string) {
  const { user } = useAuthStore()
  return user?.permissions.includes(`${resource}:${action}`) ?? false
}

// 权限包装组件
<RequirePermission action="create" resource="assets">
  <CreateAssetButton />
</RequirePermission>

// 路由级别权限
<AdminRoute path="/users" component={UserListPage} />
<PrivateRoute path="/assets" component={AssetListPage} />
```

---

## 7. 主题定制

```typescript
// Ant Design 主题配置
const theme: ThemeConfig = {
  token: {
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#f5222d',
    colorInfo: '#1890ff',
    borderRadius: 6,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  components: {
    Layout: {
      siderBg: '#001529',
      headerBg: '#ffffff',
    },
    Menu: {
      darkItemBg: '#001529',
      darkSubMenuItemBg: '#000c17',
    },
  },
}
```

---

## 8. 响应式断点

```typescript
// 使用 Ant Design Grid
const { xl, lg, md, sm, xs } = Grid.useBreakpoint()

// 布局响应式
<Row>
  <Col xl={18} lg={16} md={14} sm={12}>
    {/* 主内容区 */}
  </Col>
  <Col xl={6} lg={8} md={10} sm={12}>
    {/* 侧边栏 */}
  </Col>
</Row>

// 表格列响应式隐藏
columns: [
  { title: '名称', dataIndex: 'name', responsive: ['md'] }, // xs开始显示
  { title: '代码', dataIndex: 'code', responsive: ['lg'] }, // lg开始显示
  { title: '描述', dataIndex: 'description', responsive: ['xl'] }, // xl开始显示
]
```
