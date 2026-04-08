# Asset Management Platform - 系统架构设计

## 1. 整体架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                   │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │
│  │   React SPA     │    │   Mobile App    │    │   Third Party   │         │
│  │  (Ant Design)   │    │   (React Nav)  │    │    API Client   │         │
│  └────────┬────────┘    └────────┬────────┘    └────────┬────────┘         │
└───────────┼──────────────────────┼──────────────────────┼───────────────────┘
            │                      │                      │
            └──────────────────────┼──────────────────────┘
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────┐
│                            EDGE LAYER                                       │
│  ┌─────────────────┐    ┌───────┴───────┐    ┌─────────────────┐           │
│  │   Nginx         │    │  API Gateway  │    │   CDN           │           │
│  │  (Reverse Proxy)│    │  (Kong/Gateway)│   │  (Static Assets)│           │
│  └─────────────────┘    └───────┬───────┘    └─────────────────┘           │
└─────────────────────────────────┼───────────────────────────────────────────┘
                                  │
┌─────────────────────────────────┼───────────────────────────────────────────┐
│                          SERVICE LAYER                                      │
│  ┌─────────────────┐    ┌───────┴───────┐    ┌─────────────────┐           │
│  │  Asset Service  │    │  User Service │    │  Audit Service  │           │
│  │   (FastAPI)     │    │   (FastAPI)   │    │   (FastAPI)     │           │
│  └────────┬────────┘    └───────┬───────┘    └────────┬────────┘           │
│           │                      │                      │                   │
│  ┌────────┴────────┐    ┌───────┴───────┐    ┌─────────┴────────┐          │
│  │ Notification    │    │  Report       │    │  Integration     │          │
│  │   Service       │    │  Service      │    │  Service         │          │
│  │   (FastAPI)     │    │   (FastAPI)   │    │   (FastAPI)      │          │
│  └─────────────────┘    └───────────────┘    └──────────────────┘          │
└─────────────────────────────────────────────────────────────────────────────┘
                                   │
┌─────────────────────────────────┼───────────────────────────────────────────┐
│                          DATA LAYER                                         │
│  ┌─────────────────┐    ┌───────┴───────┐    ┌─────────────────┐           │
│  │   PostgreSQL    │    │     Redis     │    │    MongoDB      │           │
│  │  (Primary DB)   │    │   (Cache)     │    │ (Audit/Logs)    │           │
│  │  + Read Replica │    │   + Sentinel  │    │                 │           │
│  └─────────────────┘    └───────────────┘    └─────────────────┘           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.1 前端架构（React SPA）

```
src/
├── apps/                      # 微前端应用
│   ├── main/                 # 主应用（Shell）
│   ├── asset/                # 资产管理模块
│   ├── user/                 # 用户管理模块
│   └── report/               # 报表模块
├── packages/
│   ├── ui/                   # 共享UI组件库
│   ├── utils/                # 工具函数
│   ├── hooks/                # 共享Hooks
│   └── services/             # API服务封装
├── stores/                   # 状态管理（Zustand）
└── router/                   # 路由配置
```

### 1.2 后端架构（FastAPI 微服务）

**推荐：渐进式微服务架构**
- 初期使用 Monolithic FastAPI 应用
- 按模块拆分为独立服务（可扩展方案）

```
backend/
├── apps/
│   ├── api/                  # API 路由
│   │   ├── v1/
│   │   │   ├── assets/       # 资产管理 API
│   │   │   ├── users/        # 用户管理 API
│   │   │   ├── audits/       # 审计日志 API
│   │   │   └── reports/      # 报表 API
│   │   └── dependencies.py   # 依赖注入
│   ├── core/                 # 核心配置
│   │   ├── config.py
│   │   ├── security.py
│   │   └── tenant.py
│   ├── models/               # ORM 模型
│   ├── schemas/              # Pydantic 模型
│   ├── services/             # 业务逻辑
│   └── db/                   # 数据库连接
├── docker-compose.yml
└── Dockerfile
```

---

## 2. 前后端分离架构

### 2.1 API 网关设计

```
                    ┌──────────────────┐
                    │   Nginx          │
                    │  (SSL Termination)│
                    │  Static Files    │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │  API Gateway     │
                    │  (Kong/AWS API GW)│
                    │  - Rate Limit    │
                    │  - Auth          │
                    │  - Routing       │
                    └────────┬─────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼───────┐    ┌───────▼───────┐    ┌───────▼───────┐
│ Asset Service │    │ User Service  │    │ Audit Service │
│   :8001       │    │   :8002       │    │   :8003       │
└───────────────┘    └───────────────┘    └───────────────┘
```

### 2.2 认证流程（JWT）

```
┌─────────────────────────────────────────────────────────────────┐
│                     Authentication Flow                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Login Request                                                │
│  ┌─────────┐      ┌─────────┐      ┌─────────┐                  │
│  │ Client  │──────│   API   │──────│   DB    │                  │
│  │         │      │ Gateway │      │ (Verify)│                  │
│  └─────────┘      └─────────┘      └─────────┘                  │
│       │                │                                     │
│       │  POST /auth/login {username, password}                 │
│       │----------------------------------------------------───►│
│       │                │                                     │
│       │                │  Verify credentials                 │
│       │                │──────────►──────────►│
│       │                │                                     │
│       │                │  Generate tokens                     │
│       │                │◄──────────◄──────────│
│       │◄──────────────────────────────────────────────────────│
│       │                                                         │
│  2. Token Response                                               │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ {                                                        │    │
│  │   "access_token": "eyJhbGc...",     // 15min            │    │
│  │   "refresh_token": "eyJhbGc...",    // 7 days           │    │
│  │   "token_type": "Bearer",                                │    │
│  │   "expires_in": 900                                      │    │
│  │ }                                                        │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  3. API Request with Token                                       │
│  ┌─────────┐      ┌─────────┐      ┌─────────┐                  │
│  │ Client  │──────│   API   │──────│  Redis  │                  │
│  │         │      │ Gateway │      │(Blacklist│                  │
│  └─────────┘      └─────────┘      └─────────┘                  │
│       │                │                                     │
│       │  Authorization: Bearer <access_token>                 │
│       │─────────────────────────────────────────────────────►│
│       │                │                                     │
│       │                │  Validate JWT + Check blacklist      │
│       │                │──────────►──────────►│
│       │                │                                     │
│       │◄──────────────────────────────────────────────────────│
│                                                                  │
│  4. Token Refresh                                                │
│  ┌─────────┐      ┌─────────┐      ┌─────────┐                  │
│  │ Client  │──────│   API   │──────│   DB    │                  │
│  └─────────┘      └─────────┘      └─────────┘                  │
│       │                │                                     │
│       │  POST /auth/refresh {refresh_token}                    │
│       │─────────────────────────────────────────────────────►│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 JWT Token 结构

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT",
    "kid": "key-id-001"
  },
  "payload": {
    "sub": "user-uuid",
    "tenant_id": "tenant-uuid",
    "roles": ["admin", "asset_manager"],
    "permissions": ["asset:read", "asset:write", "asset:delete"],
    "iat": 1640000000,
    "exp": 1640001500,
    "iss": "asset-management-platform"
  }
}
```

### 2.4 前后端通信方式

```
┌────────────────────────────────────────────────────────────────┐
│                    API Communication                            │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  REST API (Primary)                                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  GET    /api/v1/assets           # List assets          │  │
│  │  POST   /api/v1/assets           # Create asset          │  │
│  │  GET    /api/v1/assets/{id}      # Get asset             │  │
│  │  PUT    /api/v1/assets/{id}      # Update asset          │  │
│  │  DELETE /api/v1/assets/{id}      # Delete asset          │  │
│  │  POST   /api/v1/assets/bulk      # Bulk operations       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  WebSocket (Real-time)                                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ws://api.asset.com/ws?token=xxx                         │  │
│  │                                                          │  │
│  │  Events:                                                 │  │
│  │  - asset:created    # New asset added                    │  │
│  │  - asset:updated    # Asset modified                     │  │
│  │  - asset:deleted    # Asset removed                      │  │
│  │  - notification     # User notifications                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Server-Sent Events (SSE) - Alternative to WebSocket            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  GET /api/v1/events                                      │  │
│  │                                                          │  │
│  │  - asset.sync         # Asset synchronization            │  │
│  │  - report.progress     # Report generation progress      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

---

## 3. 数据库架构

### 3.1 PostgreSQL 表结构设计

```sql
-- 核心表结构

-- 1. 租户表
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(50),
    avatar_url VARCHAR(500),
    status VARCHAR(50) DEFAULT 'active',
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(tenant_id, email)
);

-- 3. 角色表
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(tenant_id, name)
);

-- 4. 用户角色关联表
CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

-- 5. 资产表
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    asset_type_id UUID NOT NULL REFERENCES asset_types(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    serial_number VARCHAR(255),
    purchase_date DATE,
    purchase_price DECIMAL(15, 2),
    current_value DECIMAL(15, 2),
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. 资产类型表
CREATE TABLE asset_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(100) NOT NULL,
    fields JSONB DEFAULT '{}',  -- 自定义字段定义
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(tenant_id, name)
);

-- 7. 资产操作历史表
CREATE TABLE asset_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    asset_id UUID NOT NULL REFERENCES assets(id),
    user_id UUID NOT NULL REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    old_value JSONB,
    new_value JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引设计
CREATE INDEX idx_assets_tenant_id ON assets(tenant_id);
CREATE INDEX idx_assets_type_id ON assets(asset_type_id);
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_asset_audit_tenant ON asset_audit_log(tenant_id);
CREATE INDEX idx_asset_audit_asset ON asset_audit_log(asset_id);
CREATE INDEX idx_asset_audit_created ON asset_audit_log(created_at DESC);

-- 分区表（用于审计日志）
CREATE TABLE audit_logs (
    id UUID,
    tenant_id UUID,
    user_id UUID,
    action VARCHAR(100),
    resource_type VARCHAR(100),
    resource_id UUID,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- 创建月度分区
CREATE TABLE audit_logs_2026_01 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
```

### 3.2 Redis 缓存策略

```
┌─────────────────────────────────────────────────────────────────┐
│                       Redis Cache Strategy                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Session Cache                                                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Key Pattern: session:{user_id}                           │  │
│  │  Value: {                                                 │  │
│  │    "access_token": "...",                                 │  │
│  │    "refresh_token": "...",                                │  │
│  │    "roles": [...],                                        │  │
│  │    "permissions": [...]                                   │  │
│  │  }                                                        │  │
│  │  TTL: 15 minutes (aligned with access_token)              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  2. Token Blacklist                                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Key Pattern: blacklist:token:{jti}                       │  │
│  │  Value: "1"                                               │  │
│  │  TTL: Until token original expiry                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  3. User Permissions Cache                                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Key Pattern: perms:{user_id}                             │  │
│  │  Value: ["asset:read", "asset:write", ...]                 │  │
│  │  TTL: 5 minutes                                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  4. Asset Cache (Hot Data)                                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Key Pattern: asset:{tenant_id}:{asset_id}                │  │
│  │  Value: Asset JSON                                         │  │
│  │  TTL: 10 minutes                                          │  │
│  │                                                          │  │
│  │  Key Pattern: assets:list:{tenant_id}:{query_hash}         │  │
│  │  Value: Cached list result                                │  │
│  │  TTL: 5 minutes                                           │  │
│  │  Invalidation: On asset CRUD                              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  5. Rate Limiting                                                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Key Pattern: ratelimit:{identifier}:{window}              │  │
│  │  Value: Request count                                      │  │
│  │  TTL: Sliding window (1 minute / 5 minutes / 1 hour)       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  6. Distributed Lock                                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Key Pattern: lock:{resource}:{id}                         │  │
│  │  Value: Lock holder identifier                             │  │
│  │  TTL: 30 seconds (auto-release)                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 MongoDB 使用场景

```javascript
// 场景1: 审计日志集合
{
  "_id": ObjectId,
  "tenant_id": UUID,
  "user_id": UUID,
  "action": "asset.update",
  "resource_type": "asset",
  "resource_id": UUID,
  "changes": {
    "before": { "status": "active" },
    "after": { "status": "maintenance" }
  },
  "metadata": {
    "ip": "192.168.1.1",
    "user_agent": "Mozilla/5.0...",
    "browser": "Chrome",
    "os": "macOS"
  },
  "created_at": ISODate("2026-01-15T10:30:00Z")
}

// 场景2: 操作日志（高并发写入）
{
  "_id": ObjectId,
  "tenant_id": UUID,
  "service": "asset-service",
  "level": "info",
  "message": "Asset created successfully",
  "context": {
    "asset_id": UUID,
    "user_id": UUID,
    "request_id": UUID
  },
  "timestamp": ISODate
}

// 场景3: 复杂查询结果缓存
{
  "_id": ObjectId,
  "tenant_id": UUID,
  "query_type": "asset_summary_report",
  "query_params": { "date_range": ["2026-01-01", "2026-03-31"] },
  "result": { /* aggregated data */ },
  "created_at": ISODate,
  "expires_at": ISODate  // TTL index
}

// 场景4: 用户活动追踪
{
  "_id": ObjectId,
  "tenant_id": UUID,
  "user_id": UUID,
  "activities": [
    {
      "action": "login",
      "timestamp": ISODate,
      "ip": "..."
    },
    {
      "action": "view_dashboard",
      "timestamp": ISODate,
      "duration": 120
    }
  ]
}
```

---

## 4. 部署架构

### 4.1 Docker Compose 配置

```yaml
# docker-compose.yml
version: '3.8'

services:
  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - api-gateway
    networks:
      - app-network

  # API Gateway (Kong)
  api-gateway:
    image: kong:3.0
    environment:
      KONG_DATABASE: "postgres"
      KONG_PG_HOST: postgres
      KONG_PG_PORT: 5432
      KONG_PG_PASSWORD: ${DB_PASSWORD}
      KONG_DECLARATIVE_CONFIG: /var/lib/kong/kong.yml
    volumes:
      - ./kong/kong.yml:/var/lib/kong/kong.yml
    depends_on:
      - postgres
      - redis
    networks:
      - app-network

  # FastAPI Application
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/${DB_NAME}
      - REDIS_URL=redis://redis:6379/0
      - MONGODB_URL=mongodb://mongo:27017
      - SECRET_KEY=${SECRET_KEY}
      - ALGORITHM=RS256
    depends_on:
      - postgres
      - redis
      - mongo
    networks:
      - app-network

  # PostgreSQL
  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    networks:
      - app-network

  # PostgreSQL Read Replica
  postgres-replica:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=${DB_NAME}
    command: >
      postgres
      -c hot_standby=on
      -c primary_conninfo=host=postgres port=5432 user=${DB_USER} password=${DB_PASSWORD}
    volumes:
      - postgres_replica_data:/var/lib/postgresql/data
    networks:
      - app-network

  # Redis
  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
      - ./redis/redis.conf:/usr/local/etc/redis/redis.conf
    ports:
      - "6379:6379"
    networks:
      - app-network

  # Redis Sentinel
  redis-sentinel:
    image: redis:7-alpine
    command: redis-sentinel /usr/local/etc/redis/sentinel.conf
    volumes:
      - ./redis/sentinel.conf:/usr/local/etc/redis/sentinel.conf
    depends_on:
      - redis
    networks:
      - app-network

  # MongoDB
  mongo:
    image: mongo:6
    environment:
      - MONGO_INITDB_ROOT_USERNAME=${MONGO_USER}
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASSWORD}
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"
    networks:
      - app-network

  # MongoDB Replica Set Member
  mongo-rs:
    image: mongo:6
    command: mongod --replSet rs0 --port 27018
    volumes:
      - mongo_rs_data:/data/db
    networks:
      - app-network

volumes:
  postgres_data:
  postgres_replica_data:
  redis_data:
  mongo_data:
  mongo_rs_data:

networks:
  app-network:
    driver: bridge
```

### 4.2 生产环境 K8s 部署方案

```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: asset-management
  labels:
    app: asset-management

---
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: asset-management-config
  namespace: asset-management
data:
  DATABASE_URL: "postgresql://user:pass@postgres-svc:5432/assetdb"
  REDIS_URL: "redis://redis-svc:6379/0"
  MONGODB_URL: "mongodb://mongo-svc:27017"
  API_VERSION: "v1"

---
# k8s/secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: asset-management-secret
  namespace: asset-management
type: Opaque
stringData:
  SECRET_KEY: "your-secret-key-here"
  DB_PASSWORD: "postgres-password"
  REDIS_PASSWORD: "redis-password"
  JWT_PRIVATE_KEY: |
    -----BEGIN RSA PRIVATE KEY-----
    ...
    -----END RSA PRIVATE KEY-----
  JWT_PUBLIC_KEY: |
    -----BEGIN PUBLIC KEY-----
    ...
    -----END PUBLIC KEY-----

---
# k8s/postgres-statefulset.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: asset-management
spec:
  serviceName: postgres-svc
  replicas: 2
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:15
          env:
            - name: POSTGRES_USER
              value: "asset_user"
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: asset-management-secret
                  key: DB_PASSWORD
            - name: POSTGRES_DB
              value: "assetdb"
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: postgres-storage
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: postgres-storage
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: "ssd-storage"
        resources:
          requests:
            storage: 100Gi

---
# k8s/redis-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: asset-management
spec:
  replicas: 2
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          ports:
            - containerPort: 6379
          command: ["redis-server", "--requirepass", "$(REDIS_PASSWORD)"]
          env:
            - name: REDIS_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: asset-management-secret
                  key: REDIS_PASSWORD

---
# k8s/api-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: asset-management
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: asset-management/api:latest
          ports:
            - containerPort: 8000
          envFrom:
            - configMapRef:
                name: asset-management-config
            - secretRef:
                name: asset-management-secret
          resources:
            requests:
              memory: "512Mi"
              cpu: "250m"
            limits:
              memory: "2Gi"
              cpu: "1000m"
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8000
            initialDelaySeconds: 5
            periodSeconds: 5

---
# k8s/api-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: api-svc
  namespace: asset-management
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 8000
  type: ClusterIP

---
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: asset-management-ingress
  namespace: asset-management
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/rate-limit: "100"
    nginx.ingress.kubernetes.io/rate-limit-window: "1m"
spec:
  tls:
    - hosts:
        - api.asset-management.com
        - console.asset-management.com
      secretName: tls-secret
  rules:
    - host: api.asset-management.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port:
                  number: 80
```

### 4.3 Nginx 配置

```nginx
# nginx/nginx.conf
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for" '
                    'rt=$request_time uct="$upstream_connect_time" '
                    'uht="$upstream_header_time" urt="$upstream_response_time"';

    access_log /var/log/nginx/access.log main;

    # Performance
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/json application/javascript 
               application/xml application/xml+rss;

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/s;
    limit_conn_zone $binary_remote_addr zone=conn_limit:10m;

    # Upstream
    upstream api_backend {
        least_conn;
        server api-1:8000 weight=5;
        server api-2:8000 weight=5;
        server api-3:8000 weight=5;
        keepalive 32;
    }

    upstream websocket_backend {
        server api-1:8000;
        server api-2:8000;
        server api-3:8000;
    }

    server {
        listen 80;
        server_name _;
        return 301 https://$host$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name api.asset-management.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;
        ssl_session_timeout 1d;
        ssl_session_cache shared:SSL:50m;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
        ssl_prefer_server_ciphers off;

        # Security Headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # Client Body Size
        client_max_body_size 100M;

        # API Routes
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;
            limit_conn conn_limit 10;

            proxy_pass http://api_backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_set_header Connection "";

            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;

            # CORS Headers (if not using API Gateway)
            # add_header Access-Control-Allow-Origin "https://console.asset-management.com" always;
            # add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
            # add_header Access-Control-Allow-Headers "Authorization, Content-Type" always;
        }

        # WebSocket Routes
        location /ws/ {
            proxy_pass http://websocket_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_read_timeout 86400;
        }

        # Health Check
        location /health {
            proxy_pass http://api_backend/health;
            access_log off;
        }

        # Static Assets (CDN fallback)
        location /static/ {
            proxy_pass http://cdn_backend;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Frontend Server
    server {
        listen 443 ssl http2;
        server_name console.asset-management.com;

        root /var/www/html;
        index index.html;

        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        location / {
            try_files $uri $uri/ /index.html;
        }

        location /assets/ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # SPA Routing
        location /api/ {
            proxy_pass http://api_backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
```

---

## 5. 安全架构

### 5.1 JWT Token 结构

```
┌─────────────────────────────────────────────────────────────────┐
│                    JWT Token Security Design                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Access Token (15 minutes)                                       │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Header                                                     │  │
│  │ {                                                          │  │
│  │   "alg": "RS256",        // Asymmetric for security       │  │
│  │   "typ": "JWT",                                              │  │
│  │   "kid": "2026-01-key"                                      │  │
│  │ }                                                          │  │
│  │ Payload                                                    │  │
│  │ {                                                          │  │
│  │   "sub": "user-uuid",                                       │  │
│  │   "tenant_id": "tenant-uuid",                              │  │
│  │   "email": "user@example.com",                             │  │
│  │   "roles": ["admin"],                                       │  │
│  │   "permissions": ["asset:*", "user:read"],                  │  │
│  │   "jti": "unique-token-id",        // For blacklist       │  │
│  │   "iat": 1640000000,                                       │  │
│  │   "exp": 1640001500                                        │  │
│  │ }                                                          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Refresh Token (7 days)                                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ {                                                          │  │
│  │   "sub": "user-uuid",                                       │  │
│  │   "tenant_id": "tenant-uuid",                              │  │
│  │   "type": "refresh",                                        │  │
│  │   "jti": "refresh-token-id",                                │  │
│  │   "iat": 1640000000,                                       │  │
│  │   "exp": 1640600000                                        │  │
│  │ }                                                          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Token Storage                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  HttpOnly Cookie (Browser)                                  │  │
│  │  - access_token: 15min, Secure, SameSite=Strict            │  │
│  │  - refresh_token: 7days, Secure, SameSite=Strict           │  │
│  │                                                            │  │
│  │  Redis (Server-side)                                       │  │
│  │  - Session data                                            │  │
│  │  - Token blacklist                                         │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 权限控制（RBAC）

```python
# 权限模型设计
PERMISSIONS = {
    # Asset Permissions
    "asset:read": "View assets",
    "asset:create": "Create new assets",
    "asset:update": "Update existing assets",
    "asset:delete": "Delete assets",
    "asset:export": "Export asset data",
    
    # User Management
    "user:read": "View users",
    "user:create": "Create users",
    "user:update": "Update users",
    "user:delete": "Delete users",
    "user:assign-role": "Assign roles to users",
    
    # Role Management
    "role:read": "View roles",
    "role:create": "Create roles",
    "role:update": "Update roles",
    "role:delete": "Delete roles",
    
    # Audit & Reports
    "audit:read": "View audit logs",
    "report:generate": "Generate reports",
    
    # Tenant Management
    "tenant:read": "View tenant settings",
    "tenant:update": "Update tenant settings",
}

# 角色定义
DEFAULT_ROLES = {
    "super_admin": ["*"],                    # All permissions
    "tenant_admin": [
        "asset:*", "user:*", "role:*", 
        "audit:read", "report:generate"
    ],
    "asset_manager": [
        "asset:*", "audit:read", "report:generate"
    ],
    "auditor": [
        "asset:read", "audit:read", "report:generate"
    ],
    "viewer": [
        "asset:read"
    ]
}

# 权限检查装饰器
from functools import wraps
from fastapi import HTTPException

def require_permissions(*required_permissions):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            user = kwargs.get("current_user")
            if not user:
                raise HTTPException(status_code=401, detail="Unauthorized")
            
            user_perms = user.get("permissions", [])
            
            # Check for wildcard permissions
            for perm in required_permissions:
                if perm in user_perms:
                    continue
                # Check wildcard patterns (e.g., "asset:*" matches "asset:read")
                resource = perm.split(":")[0]
                if f"{resource}:*" not in user_perms and perm not in user_perms:
                    raise HTTPException(
                        status_code=403, 
                        detail=f"Permission denied: {perm}"
                    )
            return await func(*args, **kwargs)
        return wrapper
    return decorator

# 使用示例
@router.get("/assets")
@require_permissions("asset:read")
async def list_assets(current_user: dict = Depends(get_current_user)):
    ...
```

### 5.3 API 安全（限流、CORS）

```python
# API Security Configuration

# Rate Limiting Rules
RATE_LIMITS = {
    # Authentication endpoints - strict limits
    "/api/v1/auth/login": {
        "requests": 5,
        "window": 60,  # 5 requests per minute
        "by": "ip"
    },
    "/api/v1/auth/refresh": {
        "requests": 10,
        "window": 60,
        "by": "ip"
    },
    
    # API endpoints - standard limits
    "/api/v1/assets": {
        "requests": 100,
        "window": 60,  # 100 requests per minute
        "by": "user"   # By authenticated user
    },
    
    # Read endpoints - higher limits
    "/api/v1/reports": {
        "requests": 30,
        "window": 60,
        "by": "user"
    },
    
    # Default
    "default": {
        "requests": 1000,
        "window": 60,
        "by": "ip"
    }
}

# CORS Configuration
CORS_CONFIG = {
    "allow_origins": [
        "https://console.asset-management.com",
        "https://www.asset-management.com",
    ],
    "allow_methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    "allow_headers": [
        "Authorization",
        "Content-Type",
        "X-Tenant-ID",
        "X-Request-ID",
    ],
    "expose_headers": ["X-Request-ID", "X-RateLimit-Remaining"],
    "allow_credentials": True,
    "max_age": 600,  # 10 minutes
}

# Security Headers
SECURITY_HEADERS = {
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "X-XSS-Protection": "1; mode=block",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
}
```

---

## 6. 多租户设计

### 6.1 数据隔离方案

```
┌─────────────────────────────────────────────────────────────────┐
│                    Multi-Tenant Architecture                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  方案1: Schema-per-Tenant (PostgreSQL)                          │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Database: asset_management                                 │ │
│  │  ├── public.roles                                          │ │
│  │  ├── public.permissions                                    │ │
│  │  ├── tenant_a.schema                                       │ │
│  │  │   ├── users                                             │ │
│  │  │   ├── assets                                            │ │
│  │  │   └── audit_logs                                        │ │
│  │  ├── tenant_b.schema                                       │ │
│  │  │   ├── users                                             │ │
│  │  │   ├── assets                                            │ │
│  │  │   └── audit_logs                                        │ │
│  │  └── shared.public                                         │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  方案2: Tenant-ID Column (推荐 - 简单有效)                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Table: assets                                             │ │
│  │  ┌──────────────────────────────────────────────────────┐  │ │
│  │  │ id | tenant_id | name | ...                          │  │ │
│  │  │----|------------|-------|---                          │  │ │
│  │  │ 1  | tenant_a   | Asset1 | ...                        │  │ │
│  │  │ 2  | tenant_b   | Asset2 | ...                        │  │ │
│  │  └──────────────────────────────────────────────────────┘  │ │
│  │                                                            │ │
│  │  Always filter: WHERE tenant_id = :current_tenant_id      │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  方案3: Database-per-Tenant (高安全要求)                         │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Instance 1                                                │ │
│  │  └── tenant_a_db                                           │ │
│  │                                                            │ │
│  │  Instance 2                                                │ │
│  │  └── tenant_b_db                                           │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 租户标识传递

```
┌─────────────────────────────────────────────────────────────────┐
│                    Tenant Context Propagation                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Request Flow                                                 │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐       │
│  │ Client  │───▶│  Nginx  │───▶│ Kong    │───▶│ FastAPI │       │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘       │
│       │                                             │            │
│       │  Header: X-Tenant-ID: tenant-uuid           │            │
│       │────────────────────────────────────────────▶│            │
│                                                                  │
│  2. Tenant Resolution Chain                                      │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  1. Check X-Tenant-ID header (from gateway)                │  │
│  │  2. Extract from JWT token (tenant_id claim)                │  │
│  │  3. Extract from subdomain (api.tenant-a.asset.com)         │  │
│  │  4. Default tenant (for public endpoints)                   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  3. Implementation                                               │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  # FastAPI Dependency                                       │  │
│  │  async def get_tenant_id(                                   │  │
│  │      headers: Headers,                                       │  │
│  │      token: dict = Depends(verify_jwt),                      │  │
│  │  ) -> str:                                                  │  │
│  │      # Prefer header, fallback to token                     │  │
│  │      tenant_id = headers.get("X-Tenant-ID")                  │  │
│  │      if not tenant_id:                                       │  │
│  │          tenant_id = token.get("tenant_id")                 │  │
│  │      if not tenant_id:                                       │  │
│  │          raise HTTPException(401, "Tenant ID required")     │  │
│  │      return tenant_id                                       │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  4. Tenant Context in Services                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  from contextvars import ContextVar                        │  │
│  │                                                            │  │
│  │  tenant_context: ContextVar[Optional[str]] = ContextVar(   │  │
│  │      "tenant_id", default=None                             │  │
│  │  )                                                          │  │
│  │                                                            │  │
│  │  # Set tenant context at request start                     │  │
│  │  async def set_tenant_context(tenant_id: str):             │  │
│  │      tenant_context.set(tenant_id)                         │  │
│  │                                                            │  │
│  │  # Get tenant context anywhere in the call chain           │  │
│  │  def get_current_tenant() -> str:                          │  │
│  │      return tenant_context.get()                           │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. 可扩展性设计

### 7.1 插件机制

```
┌─────────────────────────────────────────────────────────────────┐
│                      Plugin Architecture                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Plugin Registry                         │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │  Plugin: asset-reports                              │  │  │
│  │  │  ├── routes: /api/v1/reports/*                     │  │  │
│  │  │  ├── hooks: [asset_created, asset_updated]         │  │  │
│  │  │  ├── permissions: [report:generate]                 │  │  │
│  │  │  └── static_assets: /reports/templates/            │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │  Plugin: slack-integration                          │  │  │
│  │  │  ├── hooks: [asset_created, asset_deleted]         │  │  │
│  │  │  ├── config: { webhook_url, channels }             │  │  │
│  │  │  └── permissions: [integration:configure]          │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Plugin Interface                                                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  class PluginInterface:                                    │  │
│  │      name: str                                             │  │
│  │      version: str                                          │  │
│  │      dependencies: List[str] = []                         │  │
│  │                                                           │  │
│  │      def register(self, app: FastAPI): ...                │  │
│  │      def unregister(self): ...                            │  │
│  │      def get_routes(self) -> List[Route]: ...             │  │
│  │      def get_hooks(self) -> Dict[str, Callable]: ...     │  │
│  │      def get_permissions(self) -> List[str]: ...          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Hook System                                                     │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ASSET_HOOKS = {                                           │  │
│  │      "asset:creating": [],    # Before asset creation     │  │
│  │      "asset:created": [],     # After asset created        │  │
│  │      "asset:updating": [],    # Before asset update       │  │
│  │      "asset:updated": [],     # After asset updated       │  │
│  │      "asset:deleting": [],    # Before asset deletion     │  │
│  │      "asset:deleted": [],     # After asset deleted       │  │
│  │  }                                                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Plugin Directory Structure                                      │
│  plugins/                                                        │
│  ├── asset-reports/                                             │
│  │   ├── __init__.py                                           │
│  │   ├── plugin.yaml                                           │
│  │   ├── routes.py                                             │
│  │   ├── services.py                                           │
│  │   └── templates/                                            │
│  └── slack-integration/                                         │
│      ├── __init__.py                                           │
│      ├── plugin.yaml                                           │
│      └── handlers.py                                           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 模块化扩展

```
┌─────────────────────────────────────────────────────────────────┐
│                    Feature Module Structure                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Core Modules (Always Loaded)                                    │
│  ├── users/              # User management                      │
│  ├── auth/               # Authentication                       │
│  ├── tenants/            # Multi-tenancy                        │
│  └── audit/              # Audit logging                        │
│                                                                  │
│  Feature Modules (Configurable)                                  │
│  ├── assets/             # Asset management (core)              │
│  ├── maintenance/        # Asset maintenance                    │
│  ├── procurement/        # Purchase workflow                    │
│  ├── reports/            # Reporting engine                     │
│  ├── notifications/      # Notification system                 │
│  ├── webhooks/           # Webhook integrations                 │
│  └── custom-fields/      # Dynamic fields                       │
│                                                                  │
│  Third-party Integrations (Plugins)                             │
│  ├── slack/              # Slack notifications                  │
│  ├── jira/               # Jira integration                     │
│  ├── salesforce/         # CRM sync                             │
│  └── custom/             # Custom integrations                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. 数据流描述

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Complete Data Flow                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  1. User Authentication Flow                                             │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐            │
│  │ Browser │────▶│   CDN   │────▶│  Nginx  │────▶│   API   │            │
│  └─────────┘     └─────────┘     └─────────┘     └────┬────┘            │
│       │                                               │                  │
│       │  POST /api/v1/auth/login                     │                  │
│       │  {email, password}                            │                  │
│       │───────────────────────────────────────────────▶                  │
│       │                                               │                  │
│       │                                    ┌──────────┴──────────┐       │
│       │                                    │  1. Validate creds  │       │
│       │                                    │  2. Check tenant    │       │
│       │                                    │  3. Generate JWT    │       │
│       │                                    │  4. Store session   │       │
│       │                                    └──────────┬──────────┘       │
│       │                                               │                  │
│       │  {access_token, refresh_token, user}        │                  │
│       │◀───────────────────────────────────────────────                  │
│       │                                               │                  │
│       │  Set-Cookie: access_token=xxx; HttpOnly     │                  │
│       │  Set-Cookie: refresh_token=yyy; HttpOnly     │                  │
│       │                                               │                  │
│  2. Asset Creation Flow                                                     │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐            │
│  │ Browser │────▶│   API   │────▶│   ORM   │────▶│PostgreSQL│            │
│  └─────────┘     └────┬────┘     └─────────┘     └────┬────┘            │
│       │               │                               │                  │
│       │  POST /api/v1/assets                          │                  │
│       │  {name, type_id, ...}                         │                  │
│       │────────────────▶                              │                  │
│       │               │                                │                  │
│       │      ┌────────┴────────┐                       │                  │
│       │      │ 1. Validate    │                       │                  │
│       │      │ 2. Check perm  │                       │                  │
│       │      │ 3. Set tenant  │                       │                  │
│       │      └────────┬────────┘                       │                  │
│       │               │                                │                  │
│       │      ┌────────▼────────┐                       │                  │
│       │      │ ORM Create      │                       │                  │
│       │      └────────┬────────┘                       │                  │
│       │               │ INSERT INTO assets...          │                  │
│       │               │───────────────────────────────▶│                  │
│       │               │                                │                  │
│       │               │        asset_id                 │                  │
│       │               │◀───────────────────────────────│                  │
│       │               │                                │                  │
│       │      ┌────────┴────────┐                       │                  │
│       │      │ Fire hooks      │                       │                  │
│       │      │ - asset:created│                       │                  │
│       │      └────────┬────────┘                       │                  │
│       │               │                                │                  │
│       │  ┌────────────┴────────────┐                   │                  │
│       │  │ Redis: Invalidate      │                   │                  │
│       │  │ cache: assets:list:*   │                   │                  │
│       │  └────────────┬────────────┘                   │                  │
│       │               │                                │                  │
│       │  ┌────────────┴────────────┐                   │                  │
│       │  │ MongoDB: Audit log      │                   │                  │
│       │  │ {action, asset_id,...}  │                   │                  │
│       │  └────────────┬────────────┘                   │                  │
│       │               │                                │                  │
│       │  {asset, message}                              │                  │
│       │◀───────────────────────────────────────────────                  │
│       │               │                                │                  │
│       │  WebSocket: broadcast asset:created event    │                  │
│       │◀───────────────────────────────────────────────                  │
│                                                                          │
│  3. Cache-Aside Read Flow                                                │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐            │
│  │ Browser │────▶│   API   │────▶│  Redis  │────▶│PostgreSQL│            │
│  └─────────┘     └────┬────┘     └────┬────┘     └────┬────┘            │
│       │               │               │               │                  │
│       │  GET /api/v1/assets/123        │               │                  │
│       │────────────────▶               │               │                  │
│       │               │                │               │                  │
│       │      ┌────────▼────────┐       │               │                  │
│       │      │ GET asset:123   │       │               │                  │
│       │      └────────┬────────┘       │               │                  │
│       │               │                │               │                  │
│       │               │  Cache Hit?    │               │                  │
│       │               ├────────────────▶               │                  │
│       │               │                │               │                  │
│       │               │◀───────────────│ (yes)         │                  │
│       │               │                                │                  │
│       │               │  Return cached data           │                  │
│       │◀──────────────│                                │                  │
│       │               │                                │                  │
│       │               │ (no) ──────────────────────────▶│                  │
│       │               │               │      SELECT * FROM               │
│       │               │               │      assets WHERE                │
│       │               │               │      id = '123'                  │
│       │               │               │◀───────────────│                │
│       │               │               │                 │                │
│       │               │  Store in cache (TTL=10m)      │                │
│       │               │────────────────▶               │                │
│       │               │               │                 │                │
│       │◀──────────────│                                │                  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 9. 环境配置

### 9.1 环境变量

```bash
# .env.example

# Application
APP_NAME=AssetManagement
APP_ENV=production
DEBUG=false
API_VERSION=v1

# Database
DB_HOST=postgres
DB_PORT=5432
DB_NAME=asset_management
DB_USER=asset_user
DB_PASSWORD=changeme
DB_POOL_SIZE=20
DB_MAX_OVERFLOW=10

# Database Replica
DB_REPLICA_HOST=postgres-replica
DB_REPLICA_PORT=5432

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=changeme
REDIS_DB=0
REDIS_MAX_CONNECTIONS=50

# MongoDB
MONGO_HOST=mongo
MONGO_PORT=27017
MONGO_USER=asset_admin
MONGO_PASSWORD=changeme
MONGO_DB=asset_audit

# Security
SECRET_KEY=your-secret-key-min-32-chars
JWT_ALGORITHM=RS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=15
JWT_REFRESH_TOKEN_EXPIRE_DAYS=7

# RSA Keys (for JWT signing)
JWT_PRIVATE_KEY_PATH=/secrets/jwt-private.pem
JWT_PUBLIC_KEY_PATH=/secrets/jwt-public.pem

# CORS
CORS_ORIGINS=https://console.asset-management.com

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_DEFAULT=1000/minute

# Logging
LOG_LEVEL=INFO
LOG_FORMAT=json
```

---

## 10. 总结

### 架构特点

| 特性 | 实现方案 |
|------|----------|
| **高性能** | Redis缓存 + PostgreSQL读写分离 + CDN静态加速 |
| **高可用** | K8s多副本 + Redis Sentinel + PostgreSQL主从 |
| **安全** | JWT(RS256) + RBAC + API限流 + CORS |
| **可扩展** | 微服务架构 + 插件机制 + 模块化设计 |
| **多租户** | Tenant-ID列隔离 + 租户上下文传播 |
| **可观测** | 结构化日志(MongoDB) + 审计日志 + Health Check |

### 推荐的部署拓扑

```
                    ┌─────────────────────────────────────┐
                    │           AWS / Azure / GCP          │
                    │                                     │
    ┌───────────────┼─────────────────────────────────────┼───────────────┐
    │               │                                     │               │
    │  ┌────────────▼────────────┐   ┌──────────────┐   │               │
    │  │     Route 53 / DNS      │   │    CloudFlare │   │               │
    │  └────────────┬────────────┘   └──────────────┘   │               │
    │               │                                     │               │
    │  ┌────────────▼─────────────────────────────────────▼────────────┐  │
    │  │                        Load Balancer                          │  │
    │  └────────────┬─────────────────────────────────────┬────────────┘  │
    │               │                                     │               │
    │  ┌────────────▼────────────┐         ┌─────────────▼────────────┐  │
    │  │     CDN (CloudFront)     │         │  API Gateway (Kong)     │  │
    │  │   Static Assets Cache   │         │  - Auth                   │  │
    │  └─────────────────────────┘         │  - Rate Limit             │  │
    │                                       │  - Routing                │  │
    │                                       └─────────────┬────────────┘  │
    │  ┌──────────────────────────────────────────────────┼────────────┐  │
    │  │                    Kubernetes Cluster            │            │  │
    │  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐│            │  │
    │  │  │ FastAPI Pod │  │ FastAPI Pod │  │ FastAPI Pod ││            │  │
    │  │  │  (Replica)  │  │  (Replica)  │  │  (Replica)  ││            │  │
    │  │  └─────────────┘  └─────────────┘  └─────────────┘│            │  │
    │  │                                                  │            │  │
    │  │  ┌───────────────────────────────────────────────┴─────────┐ │  │
    │  │  │                    RDS PostgreSQL (Multi-AZ)             │ │  │
    │  │  │  Primary ──────▶ Read Replica                            │ │  │
    │  │  └───────────────────────────────────────────────────────────┘ │  │
    │  │                                                                  │  │
    │  │  ┌──────────────────┐   ┌──────────────────┐                    │  │
    │  │  │  ElastiCache     │   │ DocumentDB       │                    │  │
    │  │  │  (Redis Cluster) │   │ (MongoDB Replica │                    │  │
    │  │  └──────────────────┘   └──────────────────┘                    │  │
    │  │                                                                  │  │
    │  └──────────────────────────────────────────────────────────────────┘  │
    │                                                                        │
    └────────────────────────────────────────────────────────────────────────┘
```
