-- Asset Management System - PostgreSQL Database Initialization Script
-- Version: 1.0.0
-- Description: Creates all tables, indexes, triggers, and initial data for the asset management system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ============================================
-- CORE TABLES: USERS & ACCESS CONTROL
-- ============================================

-- Roles table
CREATE TABLE roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(50) UNIQUE NOT NULL,
    code            VARCHAR(30) UNIQUE NOT NULL,
    description     TEXT,
    is_system_role  BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_roles_code ON roles(code);

-- Permissions table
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

CREATE INDEX idx_permissions_resource_action ON permissions(resource, action);
CREATE INDEX idx_permissions_code ON permissions(code);

-- Role permissions association
CREATE TABLE role_permissions (
    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (role_id, permission_id)
);

CREATE INDEX idx_role_permissions_role ON role_permissions(role_id);
CREATE INDEX idx_role_permissions_permission ON role_permissions(permission_id);

-- Users table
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
    location_id     UUID,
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
CREATE INDEX idx_users_username ON users(username);

-- User roles association
CREATE TABLE user_roles (
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by     UUID REFERENCES users(id),
    assigned_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (user_id, role_id)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);

-- ============================================
-- CLASSIFICATION TABLES: CATEGORIES & LOCATIONS
-- ============================================

-- Categories table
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
    
    CONSTRAINT uq_category_code UNIQUE (code, parent_id),
    CONSTRAINT chk_depreciation_method_category CHECK (depreciation_method IN ('straight_line', 'declining_balance', 'units_of_production'))
);

CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_code ON categories(code);
CREATE INDEX idx_categories_name ON categories(name);

-- Category closure table for hierarchical queries
CREATE TABLE category_closure (
    ancestor_id     UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    descendant_id   UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    depth           INT NOT NULL DEFAULT 0,
    
    PRIMARY KEY (ancestor_id, descendant_id)
);

CREATE INDEX idx_category_closure_ancestor ON category_closure(ancestor_id);
CREATE INDEX idx_category_closure_descendant ON category_closure(descendant_id);
CREATE INDEX idx_category_closure_depth ON category_closure(depth);

-- Locations table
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
    
    CONSTRAINT chk_location_type CHECK (location_type IN ('country', 'city', 'building', 'floor', 'room', 'zone', 'rack')),
    CONSTRAINT uq_location_code UNIQUE (code, parent_id)
);

CREATE INDEX idx_locations_parent ON locations(parent_id);
CREATE INDEX idx_locations_type ON locations(location_type);
CREATE INDEX idx_locations_code ON locations(code);
CREATE INDEX idx_locations_name ON locations(name);

-- Location closure table for hierarchical queries
CREATE TABLE location_closure (
    ancestor_id     UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    descendant_id   UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    depth           INT NOT NULL DEFAULT 0,
    
    PRIMARY KEY (ancestor_id, descendant_id)
);

CREATE INDEX idx_location_closure_ancestor ON location_closure(ancestor_id);
CREATE INDEX idx_location_closure_descendant ON location_closure(descendant_id);
CREATE INDEX idx_location_closure_depth ON location_closure(depth);

-- ============================================
-- BUSINESS PARTNER TABLES
-- ============================================

-- Manufacturers table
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

-- Suppliers table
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

-- ============================================
-- ASSET TABLES
-- ============================================

-- Asset models table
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

-- Add location foreign key now that locations table exists
ALTER TABLE users ADD CONSTRAINT fk_users_location FOREIGN KEY (location_id) REFERENCES locations(id);

-- Assets table (core table)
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
    current_value   DECIMAL(15,2),
    currency        VARCHAR(3) DEFAULT 'CNY',
    depreciation_method VARCHAR(20) DEFAULT 'straight_line',
    useful_life_years INT,
    salvage_value    DECIMAL(15,2) DEFAULT 0,
    
    -- Lifecycle
    purchase_date    DATE,
    warranty_start   DATE,
    warranty_end     DATE,
    depreciation_start_date DATE,
    disposal_date    DATE,
    disposal_method  VARCHAR(50),
    disposal_value   DECIMAL(15,2),
    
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
    
    CONSTRAINT chk_status CHECK (status IN ('active', 'in_storage', 'assigned', 'maintenance', 'retired', 'disposed')),
    CONSTRAINT chk_depreciation_method CHECK (depreciation_method IN ('straight_line', 'declining_balance', 'units_of_production'))
);

CREATE INDEX idx_assets_code ON assets(asset_code);
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_assets_category ON assets(category_id);
CREATE INDEX idx_assets_location ON assets(location_id);
CREATE INDEX idx_assets_assigned_to ON assets(assigned_to);
CREATE INDEX idx_assets_purchase_date ON assets(purchase_date);
CREATE INDEX idx_assets_model ON assets(model_id);
CREATE INDEX idx_assets_supplier ON assets(supplier_id);
CREATE INDEX idx_assets_manufacturer ON assets(manufacturer_id);
CREATE INDEX idx_assets_name ON assets(name);
CREATE INDEX idx_assets_serial ON assets(serial_number);

-- Composite indexes for common queries
CREATE INDEX idx_assets_category_status ON assets(category_id, status);
CREATE INDEX idx_assets_location_status ON assets(location_id, status);
CREATE INDEX idx_assets_assigned_active ON assets(assigned_to, status) WHERE status = 'assigned';

-- Asset metadata table (key-value JSONB)
CREATE TABLE asset_metadata (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    key             VARCHAR(100) NOT NULL,
    value           JSONB,
    value_type      VARCHAR(20),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_asset_metadata_key UNIQUE (asset_id, key)
);

CREATE INDEX idx_asset_metadata_asset ON asset_metadata(asset_id);
CREATE INDEX idx_asset_metadata_key ON asset_metadata(key);

-- ============================================
-- ASSET ASSIGNMENT TABLE
-- ============================================

CREATE TABLE asset_assignments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id            UUID NOT NULL REFERENCES assets(id),
    assigned_to         UUID NOT NULL REFERENCES users(id),
    assigned_by         UUID REFERENCES users(id),
    assigned_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expected_return_date DATE,
    actual_return_date  DATE,
    return_note         TEXT,
    status              VARCHAR(20) NOT NULL DEFAULT 'active',
    purpose             VARCHAR(100),
    location_id         UUID REFERENCES locations(id),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_assignment_status CHECK (status IN ('active', 'returned', 'overdue'))
);

CREATE INDEX idx_assignments_asset ON asset_assignments(asset_id);
CREATE INDEX idx_assignments_user ON asset_assignments(assigned_to);
CREATE INDEX idx_assignments_status ON asset_assignments(status);
CREATE INDEX idx_assignments_assigned_at ON asset_assignments(assigned_at);
CREATE INDEX idx_assignments_active ON asset_assignments(asset_id, actual_return_date) WHERE actual_return_date IS NULL;

-- ============================================
-- MAINTENANCE TABLES
-- ============================================

CREATE TABLE maintenance_records (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id            UUID NOT NULL REFERENCES assets(id),
    maintenance_type    VARCHAR(30) NOT NULL,
    title               VARCHAR(255) NOT NULL,
    description         TEXT,
    performed_by        UUID REFERENCES users(id),
    external_vendor     VARCHAR(255),
    scheduled_date      DATE,
    performed_date      DATE,
    completed_date      DATE,
    cost                DECIMAL(15,2),
    currency            VARCHAR(3) DEFAULT 'CNY',
    status              VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    result              TEXT,
    next_maintenance_date DATE,
    warranty_impact     BOOLEAN DEFAULT FALSE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_maintenance_type CHECK (maintenance_type IN ('preventive', 'corrective', 'inspection', 'upgrade', 'calibration')),
    CONSTRAINT chk_maintenance_status CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled'))
);

CREATE INDEX idx_maintenance_asset ON maintenance_records(asset_id);
CREATE INDEX idx_maintenance_type ON maintenance_records(maintenance_type);
CREATE INDEX idx_maintenance_status ON maintenance_records(status);
CREATE INDEX idx_maintenance_scheduled_date ON maintenance_records(scheduled_date);
CREATE INDEX idx_maintenance_performed_date ON maintenance_records(performed_date);

-- ============================================
-- CONTRACT & LICENSE TABLES
-- ============================================

CREATE TABLE contracts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_number     VARCHAR(50) UNIQUE NOT NULL,
    name                VARCHAR(255) NOT NULL,
    contract_type       VARCHAR(30) NOT NULL,
    supplier_id         UUID REFERENCES suppliers(id),
    customer_id         UUID REFERENCES users(id),
    start_date          DATE NOT NULL,
    end_date            DATE NOT NULL,
    value               DECIMAL(15,2),
    currency            VARCHAR(3) DEFAULT 'CNY',
    payment_terms       VARCHAR(100),
    status              VARCHAR(20) NOT NULL DEFAULT 'active',
    auto_renewal        BOOLEAN DEFAULT FALSE,
    renewal_notice_days INT DEFAULT 30,
    document_url        VARCHAR(500),
    description         TEXT,
    metadata            JSONB,
    created_by          UUID REFERENCES users(id),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by          UUID REFERENCES users(id),
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_contract_type CHECK (contract_type IN ('maintenance', 'warranty', 'lease', 'license', 'service', 'purchase')),
    CONSTRAINT chk_contract_status CHECK (status IN ('draft', 'active', 'expired', 'terminated', 'renewed'))
);

CREATE INDEX idx_contracts_number ON contracts(contract_number);
CREATE INDEX idx_contracts_type ON contracts(contract_type);
CREATE INDEX idx_contracts_supplier ON contracts(supplier_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_end_date ON contracts(end_date);
CREATE INDEX idx_contracts_active ON contracts(supplier_id, end_date) WHERE status = 'active';

-- Contract assets association
CREATE TABLE contract_assets (
    contract_id         UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
    asset_id            UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    coverage_start      DATE,
    coverage_end        DATE,
    coverage_details    JSONB,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (contract_id, asset_id)
);

CREATE INDEX idx_contract_assets_contract ON contract_assets(contract_id);
CREATE INDEX idx_contract_assets_asset ON contract_assets(asset_id);

-- Licenses table
CREATE TABLE licenses (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_key         VARCHAR(255) NOT NULL,
    name                VARCHAR(255) NOT NULL,
    license_type        VARCHAR(50) NOT NULL,
    vendor              VARCHAR(255),
    supplier_id         UUID REFERENCES suppliers(id),
    assigned_to         UUID REFERENCES users(id),
    max_activations     INT,
    current_activations INT DEFAULT 0,
    purchase_date       DATE,
    expiration_date     DATE,
    cost                 DECIMAL(15,2),
    currency            VARCHAR(3) DEFAULT 'CNY',
    status              VARCHAR(20) NOT NULL DEFAULT 'active',
    metadata            JSONB,
    notes               TEXT,
    created_by          UUID REFERENCES users(id),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by          UUID REFERENCES users(id),
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_license_type CHECK (license_type IN ('perpetual', 'subscription', 'trial', 'volume', 'oem')),
    CONSTRAINT chk_license_status CHECK (status IN ('active', 'expired', 'cancelled', 'suspended'))
);

CREATE INDEX idx_licenses_key ON licenses(license_key);
CREATE INDEX idx_licenses_name ON licenses(name);
CREATE INDEX idx_licenses_type ON licenses(license_type);
CREATE INDEX idx_licenses_supplier ON licenses(supplier_id);
CREATE INDEX idx_licenses_status ON licenses(status);
CREATE INDEX idx_licenses_expiration ON licenses(expiration_date);

-- ============================================
-- PURCHASE ORDER TABLES
-- ============================================

CREATE TABLE purchase_orders (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number         VARCHAR(50) UNIQUE NOT NULL,
    supplier_id         UUID NOT NULL REFERENCES suppliers(id),
    order_date          DATE NOT NULL,
    expected_date       DATE,
    received_date       DATE,
    total_amount        DECIMAL(15,2),
    currency            VARCHAR(3) DEFAULT 'CNY',
    status              VARCHAR(20) NOT NULL DEFAULT 'pending',
    payment_status      VARCHAR(20) DEFAULT 'unpaid',
    shipping_address    TEXT,
    billing_address     TEXT,
    notes               TEXT,
    created_by          UUID REFERENCES users(id),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by          UUID REFERENCES users(id),
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_order_status CHECK (status IN ('draft', 'pending', 'approved', 'ordered', 'partially_received', 'received', 'cancelled')),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('unpaid', 'partial', 'paid', 'overdue'))
);

CREATE INDEX idx_purchase_orders_number ON purchase_orders(order_number);
CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_order_date ON purchase_orders(order_date);

CREATE TABLE purchase_order_items (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_order_id   UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    asset_id            UUID REFERENCES assets(id),
    category_id         UUID REFERENCES categories(id),
    description         VARCHAR(255) NOT NULL,
    quantity            INT NOT NULL DEFAULT 1,
    unit_price          DECIMAL(15,2) NOT NULL,
    total_price         DECIMAL(15,2) NOT NULL,
    received_quantity   INT DEFAULT 0,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_quantity CHECK (quantity > 0)
);

CREATE INDEX idx_purchase_order_items_order ON purchase_order_items(purchase_order_id);
CREATE INDEX idx_purchase_order_items_asset ON purchase_order_items(asset_id);

-- ============================================
-- AUDIT & HISTORY TABLES
-- ============================================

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
    
    CONSTRAINT chk_change_type CHECK (change_type IN ('created', 'updated', 'assigned', 'unassigned', 'maintenance', 'moved', 'status_changed', 'depreciated', 'disposed'))
);

CREATE INDEX idx_asset_history_asset ON asset_history(asset_id);
CREATE INDEX idx_asset_history_type ON asset_history(change_type);
CREATE INDEX idx_asset_history_changed_at ON asset_history(changed_at);
CREATE INDEX idx_asset_history_changed_by ON asset_history(changed_by);
CREATE INDEX idx_asset_history_asset_time ON asset_history(asset_id, changed_at);

-- Audit logs table
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(50) NOT NULL,
    resource_type   VARCHAR(50) NOT NULL,
    resource_id     UUID,
    old_value       JSONB,
    new_value       JSONB,
    ip_address      VARCHAR(45),
    user_agent      VARCHAR(500),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_audit_action CHECK (action IN ('create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'import'))
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_manufacturers_updated_at BEFORE UPDATE ON manufacturers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_models_updated_at BEFORE UPDATE ON models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_asset_metadata_updated_at BEFORE UPDATE ON asset_metadata
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_asset_assignments_updated_at BEFORE UPDATE ON asset_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_records_updated_at BEFORE UPDATE ON maintenance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_licenses_updated_at BEFORE UPDATE ON licenses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchase_order_items_updated_at BEFORE UPDATE ON purchase_order_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INITIAL DATA: SYSTEM ROLES
-- ============================================

INSERT INTO roles (id, name, code, description, is_system_role) VALUES
    ('00000000-0000-0000-0000-000000000001', 'System Administrator', 'admin', 'Full system access with all permissions', TRUE),
    ('00000000-0000-0000-0000-000000000002', 'Asset Manager', 'asset_manager', 'Manage assets, assignments, and maintenance', TRUE),
    ('00000000-0000-0000-0000-000000000003', 'IT Administrator', 'it_admin', 'Manage IT assets, licenses, and configurations', TRUE),
    ('00000000-0000-0000-0000-000000000004', 'Viewer', 'viewer', 'Read-only access to view assets and reports', TRUE);

-- ============================================
-- INITIAL DATA: PERMISSIONS
-- ============================================

INSERT INTO permissions (id, name, code, resource, action, description) VALUES
    -- Asset permissions
    ('00000000-0000-0001-0000-000000000001', 'Create Asset', 'asset:create', 'asset', 'create', 'Create new assets'),
    ('00000000-0000-0001-0000-000000000002', 'Read Asset', 'asset:read', 'asset', 'read', 'View asset details'),
    ('00000000-0000-0001-0000-000000000003', 'Update Asset', 'asset:update', 'asset', 'update', 'Modify asset information'),
    ('00000000-0000-0001-0000-000000000004', 'Delete Asset', 'asset:delete', 'asset', 'delete', 'Delete assets'),
    ('00000000-0000-0001-0000-000000000005', 'Assign Asset', 'asset:assign', 'asset', 'assign', 'Assign assets to users'),
    ('00000000-0000-0001-0000-000000000006', 'Transfer Asset', 'asset:transfer', 'asset', 'transfer', 'Transfer assets between locations'),
    ('00000000-0000-0001-0000-000000000007', 'Dispose Asset', 'asset:dispose', 'asset', 'dispose', 'Dispose of assets'),
    
    -- Category permissions
    ('00000000-0000-0001-0000-000000000010', 'Manage Categories', 'category:manage', 'category', 'manage', 'Create and manage categories'),
    
    -- Location permissions
    ('00000000-0000-0001-0000-000000000011', 'Manage Locations', 'location:manage', 'location', 'manage', 'Create and manage locations'),
    
    -- User permissions
    ('00000000-0000-0001-0000-000000000012', 'Manage Users', 'user:manage', 'user', 'manage', 'Create and manage users'),
    
    -- Role permissions
    ('00000000-0000-0001-0000-000000000013', 'Manage Roles', 'role:manage', 'role', 'manage', 'Create and manage roles and permissions'),
    
    -- Supplier permissions
    ('00000000-0000-0001-0000-000000000014', 'Manage Suppliers', 'supplier:manage', 'supplier', 'manage', 'Create and manage suppliers'),
    
    -- Manufacturer permissions
    ('00000000-0000-0001-0000-000000000015', 'Manage Manufacturers', 'manufacturer:manage', 'manufacturer', 'manage', 'Create and manage manufacturers'),
    
    -- Maintenance permissions
    ('00000000-0000-0001-0000-000000000016', 'Manage Maintenance', 'maintenance:manage', 'maintenance', 'manage', 'Create and manage maintenance records'),
    
    -- Contract permissions
    ('00000000-0000-0001-0000-000000000017', 'Manage Contracts', 'contract:manage', 'contract', 'manage', 'Create and manage contracts'),
    
    -- License permissions
    ('00000000-0000-0001-0000-000000000018', 'Manage Licenses', 'license:manage', 'license', 'manage', 'Create and manage licenses'),
    
    -- Purchase order permissions
    ('00000000-0000-0001-0000-000000000019', 'Manage Purchase Orders', 'purchase_order:manage', 'purchase_order', 'manage', 'Create and manage purchase orders'),
    
    -- Report permissions
    ('00000000-0000-0001-0000-000000000020', 'View Reports', 'report:view', 'report', 'view', 'View and export reports'),
    
    -- Audit permissions
    ('00000000-0000-0001-0000-000000000021', 'View Audit Logs', 'audit:view', 'audit', 'view', 'View audit logs');

-- ============================================
-- INITIAL DATA: ROLE-PERMISSION ASSIGNMENTS
-- ============================================

-- Admin gets all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000001', id FROM permissions;

-- Asset Manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000002', id FROM permissions
WHERE code IN ('asset:create', 'asset:read', 'asset:update', 'asset:assign', 'asset:transfer',
               'category:manage', 'location:manage', 'maintenance:manage', 'contract:manage',
               'license:manage', 'purchase_order:manage', 'report:view');

-- IT Admin permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000003', id FROM permissions
WHERE code IN ('asset:create', 'asset:read', 'asset:update', 'asset:delete', 'asset:assign', 'asset:transfer', 'asset:dispose',
               'category:manage', 'location:manage', 'maintenance:manage', 'license:manage',
               'supplier:manage', 'manufacturer:manage', 'report:view', 'audit:view');

-- Viewer permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000004', id FROM permissions
WHERE code IN ('asset:read', 'report:view');

-- ============================================
-- INITIAL DATA: SUPER ADMIN USER
-- ============================================

INSERT INTO users (
    id, employee_id, username, email, password_hash, full_name,
    department, job_title, is_active, is_system_admin, created_by
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'EMP001',
    'admin',
    'admin@example.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.PQjWz6Z3cI6E4i',  -- Password: admin123
    'System Administrator',
    'IT',
    'System Administrator',
    TRUE,
    TRUE,
    '00000000-0000-0000-0000-000000000001'
);

-- Assign admin role to super admin user
INSERT INTO user_roles (user_id, role_id, assigned_by)
VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001');

-- ============================================
-- HELPER FUNCTIONS FOR CLOSURE TABLES
-- ============================================

-- Function to populate category closure table
CREATE OR REPLACE FUNCTION populate_category_closure()
RETURNS void AS $$
BEGIN
    INSERT INTO category_closure (ancestor_id, descendant_id, depth)
    SELECT c.id, c.id, 0 FROM categories c;
    
    INSERT INTO category_closure (ancestor_id, descendant_id, depth)
    SELECT p.id, c.id, c.depth + 1
    FROM categories c
    JOIN categories p ON c.parent_id = p.id
    WHERE NOT EXISTS (
        SELECT 1 FROM category_closure cc 
        WHERE cc.ancestor_id = p.id AND cc.descendant_id = c.id
    );
END;
$$ LANGUAGE plpgsql;

-- Function to populate location closure table
CREATE OR REPLACE FUNCTION populate_location_closure()
RETURNS void AS $$
BEGIN
    INSERT INTO location_closure (ancestor_id, descendant_id, depth)
    SELECT l.id, l.id, 0 FROM locations l;
    
    INSERT INTO location_closure (ancestor_id, descendant_id, depth)
    SELECT p.id, l.id, l.depth + 1
    FROM locations l
    JOIN locations p ON l.parent_id = p.id
    WHERE NOT EXISTS (
        SELECT 1 FROM location_closure lc 
        WHERE lc.ancestor_id = p.id AND lc.descendant_id = l.id
    );
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE assets IS 'Core asset table storing all asset information';
COMMENT ON TABLE categories IS 'Asset classification categories with hierarchical structure';
COMMENT ON TABLE category_closure IS 'Hierarchical closure table for efficient category subtree queries';
COMMENT ON TABLE locations IS 'Physical locations with hierarchical structure';
COMMENT ON TABLE location_closure IS 'Hierarchical closure table for efficient location subtree queries';
COMMENT ON TABLE users IS 'System users with authentication and authorization information';
COMMENT ON TABLE roles IS 'System roles for access control';
COMMENT ON TABLE permissions IS 'Granular permissions for resources and actions';
COMMENT ON TABLE role_permissions IS 'Many-to-many relationship between roles and permissions';
COMMENT ON TABLE user_roles IS 'Many-to-many relationship between users and roles';
COMMENT ON TABLE asset_assignments IS 'Asset assignment records tracking who has which asset';
COMMENT ON TABLE manufacturers IS 'Asset manufacturer/vendor information';
COMMENT ON TABLE suppliers IS 'Supplier/vendor information for procurement';
COMMENT ON TABLE maintenance_records IS 'Maintenance and service records for assets';
COMMENT ON TABLE contracts IS 'Contracts associated with assets or suppliers';
COMMENT ON TABLE contract_assets IS 'Many-to-many relationship between contracts and assets';
COMMENT ON TABLE licenses IS 'Software licenses and their assignments';
COMMENT ON TABLE purchase_orders IS 'Purchase orders for asset procurement';
COMMENT ON TABLE purchase_order_items IS 'Line items in purchase orders';
COMMENT ON TABLE asset_history IS 'Audit trail of all asset changes';
COMMENT ON TABLE audit_logs IS 'General system audit logs';
COMMENT ON TABLE models IS 'Asset models/specifications from manufacturers';
COMMENT ON TABLE asset_metadata IS 'Key-value metadata for assets using JSONB';

COMMENT ON COLUMN assets.status IS 'Asset status: active, in_storage, assigned, maintenance, retired, disposed';
COMMENT ON COLUMN assets.depreciation_method IS 'Depreciation method: straight_line, declining_balance, units_of_production';
COMMENT ON COLUMN asset_assignments.status IS 'Assignment status: active, returned, overdue';
COMMENT ON COLUMN maintenance_records.maintenance_type IS 'Type: preventive, corrective, inspection, upgrade, calibration';
COMMENT ON COLUMN maintenance_records.status IS 'Status: scheduled, in_progress, completed, cancelled';
COMMENT ON COLUMN contracts.contract_type IS 'Type: maintenance, warranty, lease, license, service, purchase';
COMMENT ON COLUMN contracts.status IS 'Status: draft, active, expired, terminated, renewed';
COMMENT ON COLUMN licenses.license_type IS 'Type: perpetual, subscription, trial, volume, oem';
COMMENT ON COLUMN licenses.status IS 'Status: active, expired, cancelled, suspended';
COMMENT ON COLUMN purchase_orders.status IS 'Status: draft, pending, approved, ordered, partially_received, received, cancelled';
COMMENT ON COLUMN purchase_orders.payment_status IS 'Status: unpaid, partial, paid, overdue';

-- ============================================
-- FINAL OUTPUT
-- ============================================

DO $$
BEGIN
    RAISE NOTICE 'Asset Management Database initialized successfully!';
    RAISE NOTICE 'Default admin user:';
    RAISE NOTICE '  Username: admin';
    RAISE NOTICE '  Password: admin123';
    RAISE NOTICE '  Email: admin@example.com';
END $$;
