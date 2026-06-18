# 共享办公空间运营管理系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Tailwind CSS 3"]
        C["Zustand 状态管理"]
        D["React Router 路由"]
        E["lucide-react 图标"]
        F["qrcode.react 二维码"]
        G["recharts 图表"]
    end
    
    subgraph "后端层"
        H["Express 4 + TypeScript"]
        I["RESTful API"]
        J["JWT 认证"]
        K["业务逻辑层"]
    end
    
    subgraph "数据层"
        L["SQLite 数据库"]
        M["Mock 数据"]
    end
    
    subgraph "外部服务"
        N["二维码生成"]
        O["支付模拟"]
    end
    
    A --> H
    H --> L
    H --> N
    H --> O
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **UI 样式**：Tailwind CSS 3
- **状态管理**：Zustand
- **路由管理**：React Router DOM v6
- **图标库**：lucide-react
- **二维码**：qrcode.react
- **图表库**：recharts
- **后端框架**：Express 4 + TypeScript
- **数据库**：SQLite（开发阶段使用内存数据库 + Mock 数据）
- **认证方式**：JWT Token

## 3. 路由定义

| 路由路径 | 页面名称 | 权限要求 |
|---------|----------|----------|
| /login | 登录页 | 公开 |
| /register | 注册页 | 公开 |
| / | 首页/仪表盘 | 登录用户 |
| /resources | 资源列表 | 登录用户 |
| /resources/:id | 资源详情 | 登录用户 |
| /booking/:id | 预订确认 | 登录用户 |
| /my-bookings | 我的预订 | 登录用户 |
| /access/:bookingId | 门禁二维码 | 登录用户 |
| /visitor | 访客登记 | 前台/运营 |
| /admin | 管理后台 | 运营方 |
| /admin/resources | 资源管理 | 运营方 |
| /admin/reports | 数据报表 | 运营方 |
| /community | 社区广场 | 登录用户 |

## 4. API 接口定义

### 4.1 认证接口

```typescript
// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'resident' | 'guest';
    company?: string;
  };
}

// POST /api/auth/register
interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'resident' | 'guest';
  company?: string;
}
```

### 4.2 资源接口

```typescript
interface Resource {
  id: number;
  name: string;
  type: 'desk' | 'office' | 'meeting_room';
  description: string;
  capacity?: number;
  dailyPrice: number;
  monthlyPrice: number;
  minBookingHours: number;
  amenities: string[];
  images: string[];
  status: 'available' | 'occupied' | 'maintenance';
  location: string;
}

// GET /api/resources?type=&status=
// GET /api/resources/:id
// POST /api/resources (admin)
// PUT /api/resources/:id (admin)
// DELETE /api/resources/:id (admin)
```

### 4.3 预订接口

```typescript
interface Booking {
  id: number;
  resourceId: number;
  resourceName: string;
  userId: number;
  userName: string;
  startDate: string;
  endDate: string;
  durationHours: number;
  type: 'daily' | 'weekly' | 'monthly';
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'unpaid' | 'paid' | 'monthly_settlement';
  freeMeetingCreditsUsed: number;
  createdAt: string;
}

// GET /api/bookings (我的预订)
// GET /api/bookings/:id
// POST /api/bookings (创建预订)
// PUT /api/bookings/:id/cancel (取消预订)
```

### 4.4 门禁接口

```typescript
interface AccessQRCode {
  bookingId: number;
  token: string;
  expiresAt: string;
  qrCodeData: string;
}

// GET /api/access/:bookingId/qrcode
// POST /api/access/verify (门禁验证)
```

### 4.5 访客接口

```typescript
interface Visitor {
  id: number;
  name: string;
  phone: string;
  company: string;
  hostId: number;
  hostName: string;
  purpose: string;
  checkInTime: string;
  checkOutTime?: string;
  status: 'waiting' | 'checked_in' | 'checked_out';
}

// POST /api/visitors/register
// GET /api/visitors (admin)
// PUT /api/visitors/:id/checkout
```

### 4.6 报表接口

```typescript
interface ReportData {
  occupancyRate: number;
  vacancyRate: number;
  monthlyRevenue: number;
  revenueByType: { type: string; amount: number }[];
  occupancyByResource: { name: string; rate: number }[];
  monthlyTrend: { month: string; revenue: number; bookings: number }[];
}

// GET /api/reports/overview
// GET /api/reports/occupancy
// GET /api/reports/revenue
```

### 4.7 社区接口

```typescript
interface CommunityPost {
  id: number;
  userId: number;
  userName: string;
  userCompany: string;
  type: 'job' | 'cooperation';
  title: string;
  content: string;
  tags: string[];
  contactInfo: string;
  createdAt: string;
  likes: number;
}

// GET /api/community/posts
// GET /api/community/posts/:id
// POST /api/community/posts
// PUT /api/community/posts/:id/like
```

## 5. 服务端架构

```mermaid
graph LR
    A["路由层 (Routes)"] --> B["控制器层 (Controllers)"]
    B --> C["服务层 (Services)"]
    C --> D["数据访问层 (Repositories)"]
    D --> E["SQLite 数据库"]
    F["中间件 (Auth, Logger)"] --> A
    G["工具函数 (Utils)"] --> C
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : creates
    USERS ||--o{ COMMUNITY_POSTS : publishes
    RESOURCES ||--o{ BOOKINGS : has
    BOOKINGS ||--o| ACCESS_CODES : generates
    USERS ||--o{ VISITORS : hosts

    USERS {
        int id PK
        string name
        string email
        string password_hash
        string role
        string company
        int free_meeting_credits
        datetime created_at
    }

    RESOURCES {
        int id PK
        string name
        string type
        string description
        int capacity
        decimal daily_price
        decimal monthly_price
        int min_booking_hours
        string amenities
        string images
        string status
        string location
    }

    BOOKINGS {
        int id PK
        int resource_id FK
        int user_id FK
        datetime start_date
        datetime end_date
        int duration_hours
        string type
        decimal total_amount
        string status
        string payment_status
        int free_credits_used
        datetime created_at
    }

    ACCESS_CODES {
        int id PK
        int booking_id FK
        string token
        datetime expires_at
        string status
    }

    VISITORS {
        int id PK
        string name
        string phone
        string company
        int host_id FK
        string purpose
        datetime check_in_time
        datetime check_out_time
        string status
    }

    COMMUNITY_POSTS {
        int id PK
        int user_id FK
        string type
        string title
        string content
        string tags
        string contact_info
        int likes
        datetime created_at
    }
```

### 6.2 目录结构

```
├── api/                    # 后端代码
│   ├── src/
│   │   ├── controllers/    # 控制器
│   │   ├── services/       # 业务逻辑
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   ├── middleware/     # 中间件
│   │   ├── utils/          # 工具函数
│   │   └── index.ts        # 入口
│   └── package.json
│
├── src/                    # 前端代码
│   ├── components/         # 公共组件
│   ├── pages/              # 页面组件
│   ├── hooks/              # 自定义 Hooks
│   ├── store/              # Zustand 状态
│   ├── utils/              # 工具函数
│   ├── types/              # 类型定义
│   └── App.tsx
│
└── shared/                 # 共享类型
    └── types.ts
```
