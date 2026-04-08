# Asset Management System - Data Model

## 1. E-R Diagram Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                    CORE ENTITIES                                    │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                     │
│  ┌──────────────┐         ┌──────────────────┐         ┌──────────────────┐         │
│  │   categories │◄────────│      assets      ├────────►│     models       │         │
│  │              │   1:N   │                  │   N:1   │                  │         │
│  └──────────────┘         └──────────────────┘         └──────────────────┘         │
│         │                         │                            │                     │
│         │                         │                            │                     │
│         │                         ▼                            │                     │
│         │                 ┌──────────────────┐                   │                     │
│         │                 │asset_assignments│                   │                     │
│         │                 └──────────────────┘                   │                     │
│         │                         │                                                        │
│         │                         ▼                                                        │
│         │                 ┌──────────────────┐                                           │
│         └────────────────►│      users       │◄──────────────────────┐                  │
│                          └──────────────────┘                       │                  │
│                                   ▲                                │                  │
│                                   │                         ┌──────┴───────┐           │
│                          ┌────────┴────────┐                │    roles     │           │
│                          │      roles      │◄───────────────┤              │           │
│                          │  permissions    │    N:M        └──────────────┘           │
│                          └─────────────────┘                                           │
│                                                                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                  RELATIONSHIP ENTITIES                               │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                     │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────────┐    │
│  │   suppliers  │    │manufacturers │    │  locations   │    │ maintenance_logs │    │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────────┘    │
│        │                   │                  │                     │              │
│        │                   │                  │                     │              │
│        └───────────────────┴────────┬─────────┴─────────────────────┘              │
│                                     │                                              │
│                                     ▼                                              │
│                           ┌──────────────────┐                                    │
│                           │      assets      │                                    │
│                           └──────────────────┘                                    │
│                                                                                     │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                   BUSINESS ENTITIES                                  │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                     │
│  ┌──────────────┐    ┌──────────────────┐    ┌──────────────────┐                   │
│  │   contracts  │◄───┤  purchase_orders │◄───┤      assets      │                   │
│  └──────────────┘    └──────────────────┘    └──────────────────┘                   │
│        │                                        │                                     │
│        │                                        ▼                                     │
│        │                              ┌──────────────────┐                          │
│        └────────────────────────────►│  asset_history   │                          │
│                                       └──────────────────┘                          │
│                                                                                     │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Table Definitions

### 2.1 Core Entities

#### 2.1.1 assets (核心资产表)

```sql
CREATE TABLE assets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_code      VARCHAR(50) UNIQUE NOT NULL,
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    
    -- Classification
    category_id     UUID NOT NULL REFERENCES categories(id),
    model_id        UUID REFERENCES models(id),
    
    -- Location
    location_id     UUID REFERENCES locations(id),
    custom_location VARCHAR(255),
    
    -- Financial
    purchase_price  DECIMAL(15,2),
    current_value    DECIMAL(15,2),
    currency         VARCHAR(3) DEFAULT 'CNY',
    depreciation_method VARCHAR(20) DEFAULT 'straight_line',
    useful_life_years INT,
    salvage_value    DECIMAL(15,2) DEFAULT 0,
    
    -- Lifecycle
    purchase_date    DATE,
    warranty_start   DATE,
    warranty_end     DATE,
    depreciation_start_date DATE,
    disposal_date     DATE,
    disposal_method   VARCHAR(50),
    disposal_value    DECIMAL(15,2),
    
    -- Supplier & Manufacturer
    supplier_id      UUID REFERENCES suppliers(id),
    manufacturer_id  UUID REFERENCES manufacturers(id),
    serial_number    VARCHAR(100),
    batch_number     VARCHAR(100),
    
    -- Assignment
    assigned_to      UUID REFERENCES users(id),
    
    -- Metadata
    created_by       UUID REFERENCES users(id),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by       UUID REFERENCES users(id),
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Additional
    notes            TEXT,
    metadata         JSONB,
    
    CONSTRAINT chk_status CHECK (status IN ('active', 'in_storage', 'assigned', 
                                             'maintenance', 'retired', 'disposed')),
    CONSTRAINT chk_depreciation_method CHECK (depreciation_method IN ('straight_line', 
                                                                      'declining_balance',
                                                                      'units_of_production'))
);

CREATE INDEX idx_assets_code ON assets(asset_code);
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_assets_category ON assets(category_id);
CREATE INDEX idx_assets_location ON assets(location_id);
CREATE INDEX idx_assets_assigned_to ON assets(assigned_to);
CREATE INDEX idx_assets_purchase_date ON assets(purchase_date);
```

#### 2.1.2 categories (资产分类表)

```sql
CREATE TABLE categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL,
    code            VARCHAR(30) UNIQUE NOT NULL,
    parent_id       UUID REFERENCES categories(id),
    description     TEXT,
    depreciation_method VARCHAR(20) DEFAULT 'straight_line',
    default_useful_life INT,
    icon            VARCHAR(50),
    color           VARCHAR(7),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_category_code UNIQUE (code, parent_id)
);

CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_code ON categories(code);
```

**资产分类层级示例：**
```
IT硬件资产
├── 服务器
│   ├── 塔式服务器
│   └── 机架式服务器
├── 网络设备
│   ├── 交换机
│   ├── 路由器
│   └── 防火墙
├── 计算机
│   ├── 台式机
│   └── 笔记本
├── 显示器
└── 外设
软件资产
├── 软件许可证
├── SaaS订阅
└── 证书
财务资产
├── 投资
├── 债券
└── 金融产品
设施资产
├── 建筑
├── 办公空间
├── 办公家具
└── 生产线
```

#### 2.1.3 models (资产型号表)

```sql
CREATE TABLE models (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    model_number    VARCHAR(100),
    manufacturer_id UUID NOT NULL REFERENCES manufacturers(id),
    category_id     UUID NOT NULL REFERENCES categories(id),
    specifications  JSONB,
    datasheet_url   VARCHAR(500),
    image_url       VARCHAR(500),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_model_number UNIQUE (manufacturer_id, model_number)
);

CREATE INDEX idx_models_manufacturer ON models(manufacturer_id);
CREATE INDEX idx_models_category ON models(category_id);
CREATE INDEX idx_models_name ON models(name);
```

#### 2.1.4 locations (位置表)

```sql
CREATE TABLE locations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(30) NOT NULL,
    parent_id       UUID REFERENCES locations(id),
    location_type   VARCHAR(30) NOT NULL,
    address_line1   VARCHAR(255),
    address_line2   VARCHAR(255),
    city            VARCHAR(100),
    state           VARCHAR(100),
    postal_code     VARCHAR(20),
    country         VARCHAR(100) DEFAULT '中国',
    latitude        DECIMAL(10,8),
    longitude       DECIMAL(11,8),
    capacity        INT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_location_type CHECK (location_type IN ('country', 'city', 
                                                            'building', 'floor', 
                                                            'room', 'zone', 'rack')),
    CONSTRAINT uq_location_code UNIQUE (code, parent_id)
);

CREATE INDEX idx_locations_parent ON locations(parent_id);
CREATE INDEX idx_locations_type ON locations(location_type);
CREATE INDEX idx_locations_code ON locations(code);
```

**位置层级示例：**
```
中国
└── 北京
    └── 中关村大厦
        └── 5楼
            ├── 501房间
            │   └── A区机柜
            └── 502房间
                └── B区机柜
```

---

### 2.2 User & Access Control

#### 2.2.1 users (用户表)

```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id     VARCHAR(30) UNIQUE NOT NULL,
    username        VARCHAR(50) UNIQUE NOT NULL,
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(20),
    mobile          VARCHAR(20),
    avatar_url      VARCHAR(500),
    department      VARCHAR(100),
    job_title       VARCHAR(100),
    manager_id      UUID REFERENCES users(id),
    location_id     UUID REFERENCES locations(id),
    is_active       BOOLEAN DEFAULT TRUE,
    is_system_admin BOOLEAN DEFAULT FALSE,
    last_login_at   TIMESTAMP,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by      UUID REFERENCES users(id),
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_employee_id ON users(employee_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_department ON users(department);
CREATE INDEX idx_users_location ON users(location_id);
CREATE INDEX idx_users_manager ON users(manager_id);
```

#### 2.2.2 roles (角色表)

```sql
CREATE TABLE roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(50) UNIQUE NOT NULL,
    code            VARCHAR(30) UNIQUE NOT NULL,
    description     TEXT,
    is_system_role  BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 预定义角色: admin, asset_manager, it_admin, viewer
```

#### 2.2.3 permissions (权限表)

```sql
CREATE TABLE permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL,
    code            VARCHAR(50) UNIQUE NOT NULL,
    resource        VARCHAR(50) NOT NULL,
    action          VARCHAR(30) NOT NULL,
    description     TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_permission_code UNIQUE (resource, action)
);

-- 权限示例:
-- asset:create, asset:read, asset:update, asset:delete, asset:assign
-- category:manage, location:manage, user:manage, report:view
```

#### 2.2.4 role_permissions (角色权限关联表)

```sql
CREATE TABLE role_permissions (
    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (role_id, permission_id)
);
```

#### 2.2.5 user_roles (用户角色关联表)

```sql
CREATE TABLE user_roles (
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by     UUID REFERENCES users(id),
    assigned_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (user_id, role_id)
);
```

---

### 2.3 Asset Assignment

#### 2.3.1 asset_assignments (资产分配表)

```sql
CREATE TABLE asset_assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES assets(id),
    assigned_to     UUID NOT NULL REFERENCES users(id),
    assigned_by     UUID REFERENCES users(id),
    assigned_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expected_return_date DATE,
    actual_return_date   DATE,
    return_note     TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    purpose         VARCHAR(100),
    location_id     UUID REFERENCES locations(id),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_assignment_status CHECK (status IN ('active', 'returned', 'overdue'))
);

CREATE INDEX idx_assignments_asset ON asset_assignments(asset_id);
CREATE INDEX idx_assignments_user ON asset_assignments(assigned_to);
CREATE INDEX idx_assignments_status ON asset_assignments(status);
CREATE INDEX idx_assignments_assigned_at ON asset_assignments(assigned_at);
```

---

### 2.4 Supplier & Manufacturer

#### 2.4.1 suppliers (供应商表)

```sql
CREATE TABLE suppliers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(30) UNIQUE NOT NULL,
    contact_person  VARCHAR(100),
    email           VARCHAR(255),
    phone           VARCHAR(20),
    mobile          VARCHAR(20),
    website         VARCHAR(255),
    address_line1   VARCHAR(255),
    address_line2   VARCHAR(255),
    city            VARCHAR(100),
    state           VARCHAR(100),
    postal_code     VARCHAR(20),
    country         VARCHAR(100),
    tax_id          VARCHAR(50),
    bank_account    VARCHAR(100),
    payment_terms   VARCHAR(50),
    rating          INT CHECK (rating >= 1 AND rating <= 5),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_suppliers_code ON suppliers(code);
CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_suppliers_city ON suppliers(city);
```

#### 2.4.2 manufacturers (制造商表)

```sql
CREATE TABLE manufacturers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(30) UNIQUE NOT NULL,
    contact_person  VARCHAR(100),
    email           VARCHAR(255),
    phone           VARCHAR(20),
    website         VARCHAR(255),
    logo_url        VARCHAR(500),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_manufacturers_code ON manufacturers(code);
CREATE INDEX idx_manufacturers_name ON manufacturers(name);
```

---

### 2.5 Maintenance

#### 2.5.1 maintenance_logs (维护记录表)

```sql
CREATE TABLE maintenance_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES assets(id),
    maintenance_type VARCHAR(30) NOT NULL,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    performed_by    UUID REFERENCES users(id),
    external_vendor VARCHAR(255),
    scheduled_date  DATE,
    performed_date  DATE,
    completed_date  DATE,
    cost            DECIMAL(15,2),
    currency        VARCHAR(3) DEFAULT 'CNY',
    status          VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    result          TEXT,
    next_maintenance_date DATE,
    warranty_impact BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_maintenance_type CHECK (maintenance_type IN ('preventive', 
                                                                 'corrective', 
                                                                 'inspection',
                                                                 'upgrade',
                                                                 'calibration')),
    CONSTRAINT chk_maintenance_status CHECK (status IN ('scheduled', 'in_progress', 
                                                         'completed', 'cancelled'))
);

CREATE INDEX idx_maintenance_asset ON maintenance_logs(asset_id);
CREATE INDEX idx_maintenance_type ON maintenance_logs(maintenance_type);
CREATE INDEX idx_maintenance_status ON maintenance_logs(status);
CREATE INDEX idx_maintenance_scheduled_date ON maintenance_logs(scheduled_date);
```

---

### 2.6 Business & Contracts

#### 2.6.1 contracts (合同表)

```sql
CREATE TABLE contracts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_number VARCHAR(50) UNIQUE NOT NULL,
    name            VARCHAR(255) NOT NULL,
    contract_type   VARCHAR(30) NOT NULL,
    supplier_id     UUID REFERENCES suppliers(id),
    customer_id     UUID REFERENCES users(id),
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    value           DECIMAL(15,2),
    currency        VARCHAR(3) DEFAULT 'CNY',
    payment_terms   VARCHAR(100),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    auto_renewal    BOOLEAN DEFAULT FALSE,
    renewal_notice_days INT DEFAULT 30,
    document_url     VARCHAR(500),
    description     TEXT,
    metadata        JSONB,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by      UUID REFERENCES users(id),
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_contract_type CHECK (contract_type IN ('maintenance', 'warranty',
                                                           'lease', 'license',
                                                           'service', 'purchase')),
    CONSTRAINT chk_contract_status CHECK (status IN ('draft', 'active', 'expired',
                                                     'terminated', 'renewed'))
);

CREATE INDEX idx_contracts_number ON contracts(contract_number);
CREATE INDEX idx_contracts_type ON contracts(contract_type);
CREATE INDEX idx_contracts_supplier ON contracts(supplier_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_end_date ON contracts(end_date);
```

#### 2.6.2 contract_assets (合同资产关联表)

```sql
CREATE TABLE contract_assets (
    contract_id     UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
    asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    coverage_start  DATE,
    coverage_end    DATE,
    coverage_details JSONB,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (contract_id, asset_id)
);
```

#### 2.6.3 purchase_orders (采购订单表)

```sql
CREATE TABLE purchase_orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number    VARCHAR(50) UNIQUE NOT NULL,
    supplier_id     UUID NOT NULL REFERENCES suppliers(id),
    order_date      DATE NOT NULL,
    expected_date   DATE,
    received_date   DATE,
    total_amount    DECIMAL(15,2),
    currency        VARCHAR(3) DEFAULT 'CNY',
    status          VARCHAR(20) NOT NULL DEFAULT 'pending',
    payment_status  VARCHAR(20) DEFAULT 'unpaid',
    shipping_address TEXT,
    billing_address TEXT,
    notes           TEXT,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by      UUID REFERENCES users(id),
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_order_status CHECK (status IN ('draft', 'pending', 'approved',
                                                   'ordered', 'partially_received',
                                                   'received', 'cancelled')),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('unpaid', 'partial', 
                                                            'paid', 'overdue'))
);

CREATE INDEX idx_purchase_orders_number ON purchase_orders(order_number);
CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_order_date ON purchase_orders(order_date);
```

#### 2.6.4 purchase_order_items (采购订单明细表)

```sql
CREATE TABLE purchase_order_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    asset_id        UUID REFERENCES assets(id),
    category_id     UUID REFERENCES categories(id),
    description     VARCHAR(255) NOT NULL,
    quantity        INT NOT NULL DEFAULT 1,
    unit_price      DECIMAL(15,2) NOT NULL,
    total_price     DECIMAL(15,2) NOT NULL,
    received_quantity INT DEFAULT 0,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_quantity CHECK (quantity > 0)
);

CREATE INDEX idx_purchase_order_items_order ON purchase_order_items(purchase_order_id);
CREATE INDEX idx_purchase_order_items_asset ON purchase_order_items(asset_id);
```

---

### 2.7 Audit & History

#### 2.7.1 asset_history (资产变更日志表)

```sql
CREATE TABLE asset_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES assets(id),
    change_type     VARCHAR(30) NOT NULL,
    field_name      VARCHAR(50),
    old_value       TEXT,
    new_value       TEXT,
    changed_by      UUID REFERENCES users(id),
    changed_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason          TEXT,
    metadata        JSONB,
    ip_address      VARCHAR(45),
    
    CONSTRAINT chk_change_type CHECK (change_type IN ('created', 'updated', 'assigned',
                                                       'unassigned', 'maintenance',
                                                       'moved', 'status_changed',
                                                       'depreciated', 'disposed'))
);

CREATE INDEX idx_asset_history_asset ON asset_history(asset_id);
CREATE INDEX idx_asset_history_type ON asset_history(change_type);
CREATE INDEX idx_asset_history_changed_at ON asset_history(changed_at);
CREATE INDEX idx_asset_history_changed_by ON asset_history(changed_by);
```

---

## 3. Foreign Key Relationships Summary

```
assets
├── categories.id         → 资产分类
├── models.id             → 资产型号
├── locations.id          → 物理位置
├── suppliers.id          → 供应商
├── manufacturers.id      → 制造商
├── assigned_to (users.id) → 当前持有人
├── created_by (users.id)  → 创建人
└── updated_by (users.id)  → 更新人

asset_assignments
├── assets.id             → 资产
├── assigned_to (users.id) → 分配给谁
├── assigned_by (users.id) → 分配人
└── location_id           → 分配位置

asset_history
├── assets.id             → 资产
└── changed_by (users.id)  → 变更人

categories
└── parent_id (categories.id) → 上级分类

locations
└── parent_id (locations.id)   → 上级位置

maintenance_logs
├── assets.id             → 资产
└── performed_by (users.id) → 维护人

contract_assets
├── contracts.id          → 合同
└── assets.id              → 资产

purchase_orders
├── suppliers.id          → 供应商
├── created_by (users.id)  → 创建人
└── updated_by (users.id)  → 更新人

purchase_order_items
├── purchase_orders.id    → 采购订单
└── assets.id              → 关联资产

users
├── manager_id (users.id)  → 上级
├── location_id            → 办公位置
└── created_by (users.id)  → 创建人

user_roles
├── users.id               → 用户
└── roles.id               → 角色

role_permissions
├── roles.id               → 角色
└── permissions.id         → 权限

roles
└── (系统预定义)

permissions
└── (系统预定义)
```

---

## 4. Index Recommendations

### 4.1 Primary Indexes (自动创建)
- 所有表的 `id` 字段都有唯一索引

### 4.2 Foreign Key Indexes
```sql
-- assets 表的外键索引
CREATE INDEX idx_assets_category ON assets(category_id);
CREATE INDEX idx_assets_model ON assets(model_id);
CREATE INDEX idx_assets_location ON assets(location_id);
CREATE INDEX idx_assets_supplier ON assets(supplier_id);
CREATE INDEX idx_assets_manufacturer ON assets(manufacturer_id);

-- asset_assignments 表的外键索引
CREATE INDEX idx_assignments_asset ON asset_assignments(asset_id);
CREATE INDEX idx_assignments_user ON asset_assignments(assigned_to);

-- maintenance_logs 表的外键索引
CREATE INDEX idx_maintenance_asset ON maintenance_logs(asset_id);

-- 其他高频查询字段索引
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_assets_purchase_date ON assets(purchase_date);
CREATE INDEX idx_contracts_supplier ON contracts(supplier_id);
CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
```

### 4.3 Composite Indexes (复合索引)
```sql
-- 高频查询优化
CREATE INDEX idx_assets_category_status ON assets(category_id, status);
CREATE INDEX idx_assets_location_status ON assets(location_id, status);
CREATE INDEX idx_assets_assigned_active ON assets(assigned_to, status) WHERE status = 'assigned';
CREATE INDEX idx_maintenance_asset_date ON maintenance_logs(asset_id, performed_date);
CREATE INDEX idx_asset_history_asset_time ON asset_history(asset_id, changed_at);
```

### 4.4 Partial Indexes (部分索引)
```sql
-- 未归还的资产分配
CREATE INDEX idx_active_assignments ON asset_assignments(asset_id, actual_return_date) 
WHERE actual_return_date IS NULL;

-- 即将过期的保修
CREATE INDEX idx_warranty_expiring ON assets(id) 
WHERE warranty_end BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '90 days';

-- 活跃合同
CREATE INDEX idx_active_contracts ON contracts(supplier_id, end_date) 
WHERE status = 'active';
```

---

## 5. Data Integrity & Constraints

### 5.1 Check Constraints
```sql
-- 资产状态值
ALTER TABLE assets ADD CONSTRAINT chk_assets_status 
CHECK (status IN ('active', 'in_storage', 'assigned', 'maintenance', 'retired', 'disposed'));

-- 位置类型
ALTER TABLE locations ADD CONSTRAINT chk_locations_type 
CHECK (location_type IN ('country', 'city', 'building', 'floor', 'room', 'zone', 'rack'));

-- 折旧方法
ALTER TABLE assets ADD CONSTRAINT chk_depreciation_method 
CHECK (depreciation_method IN ('straight_line', 'declining_balance', 'units_of_production'));
```

### 5.2 Trigger 示例 (自动更新updated_at)
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 5.3 资产历史记录 Trigger
```sql
CREATE OR REPLACE FUNCTION log_asset_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO asset_history (asset_id, change_type, new_value, changed_by)
        VALUES (NEW.id, 'created', row_to_json(NEW), NEW.created_by);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO asset_history (asset_id, change_type, field_name, old_value, new_value, changed_by)
        SELECT NEW.id, 'updated', key, value::text, new_value::text, NEW.updated_by
        FROM jsonb_each(row_to_json(OLD)) AS old_rec(key, value)
        JOIN jsonb_each(row_to_json(NEW)) AS new_rec(key, new_value) ON key = new_rec.key
        WHERE old_rec.value::text != new_rec.value::text;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER asset_change_logger
AFTER INSERT OR UPDATE ON assets
FOR EACH ROW EXECUTE FUNCTION log_asset_changes();
```

---

## 6. Entity Relationship Details

### 6.1 资产分类树 (使用闭包表优化层级查询)

```sql
CREATE TABLE category_closure (
    ancestor_id     UUID NOT NULL REFERENCES categories(id),
    descendant_id   UUID NOT NULL REFERENCES categories(id),
    depth           INT NOT NULL DEFAULT 0,
    
    PRIMARY KEY (ancestor_id, descendant_id)
);

-- 查询所有子类
CREATE OR REPLACE FUNCTION get_subcategories(parent_id UUID)
RETURNS TABLE(id UUID) AS $$
BEGIN
    RETURN QUERY SELECT descendant_id FROM category_closure WHERE ancestor_id = parent_id;
END;
$$ LANGUAGE plpgsql;
```

### 6.2 位置层级树 (同样使用闭包表)

```sql
CREATE TABLE location_closure (
    ancestor_id     UUID NOT NULL REFERENCES locations(id),
    descendant_id   UUID NOT NULL REFERENCES locations(id),
    depth            INT NOT NULL DEFAULT 0,
    
    PRIMARY KEY (ancestor_id, descendant_id)
);
```

---

## 7. Depreciation Calculation Examples

### 7.1 直线折旧法
```sql
CREATE OR REPLACE FUNCTION calculate_straight_line_depreciation(
    p_purchase_price DECIMAL,
    p_salvage_value DECIMAL,
    p_useful_life_years INT,
    p_purchase_date DATE
) RETURNS DECIMAL AS $$
DECLARE
    v_annual_depreciation DECIMAL;
    v_years_elapsed INT;
BEGIN
    v_annual_depreciation = (p_purchase_price - p_salvage_value) / p_useful_life_years;
    v_years_elapsed = EXTRACT(YEAR FROM AGE(CURRENT_DATE, p_purchase_date));
    RETURN GREATEST(p_purchase_price - (v_annual_depreciation * v_years_elapsed), p_salvage_value);
END;
$$ LANGUAGE plpgsql;
```

### 7.2 双倍余额递减法
```sql
CREATE OR REPLACE FUNCTION calculate_declining_balance_depreciation(
    p_purchase_price DECIMAL,
    p_salvage_value DECIMAL,
    p_useful_life_years INT,
    p_purchase_date DATE
) RETURNS DECIMAL AS $$
DECLARE
    v_rate DECIMAL;
    v_years_elapsed INT;
    v_current_value DECIMAL;
BEGIN
    v_rate = 2.0 / p_useful_life_years;
    v_years_elapsed = EXTRACT(YEAR FROM AGE(CURRENT_DATE, p_purchase_date));
    v_current_value = p_purchase_price;
    
    FOR i IN 1..v_years_elapsed LOOP
        v_current_value = v_current_value * (1 - v_rate);
        IF v_current_value < p_salvage_value THEN
            RETURN p_salvage_value;
        END IF;
    END LOOP;
    
    RETURN GREATEST(v_current_value, p_salvage_value);
END;
$$ LANGUAGE plpgsql;
```

---

## 8. Summary

### 表清单 (共18张表)
1. **assets** - 核心资产表
2. **categories** - 资产分类
3. **models** - 资产型号
4. **locations** - 位置层级
5. **users** - 用户
6. **roles** - 角色
7. **permissions** - 权限
8. **role_permissions** - 角色权限关联
9. **user_roles** - 用户角色关联
10. **asset_assignments** - 资产分配
11. **suppliers** - 供应商
12. **manufacturers** - 制造商
13. **maintenance_logs** - 维护记录
14. **contracts** - 合同
15. **contract_assets** - 合同资产关联
16. **purchase_orders** - 采购订单
17. **purchase_order_items** - 采购订单明细
18. **asset_history** - 资产变更日志

### 扩展表 (层级优化)
19. **category_closure** - 分类层级闭包表
20. **location_closure** - 位置层级闭包表
