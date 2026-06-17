## 1. 架构设计

```mermaid
graph TD
    subgraph "前端展示层"
        A["React + TypeScript"] --> B["React Router 路由"]
        A --> C["Zustand 状态管理"]
        A --> D["Tailwind CSS 样式"]
        A --> E["Lucide React 图标"]
    end
    subgraph "数据层"
        F["Mock 数据服务"] --> G["TypeScript 类型定义"]
    end
    subgraph "组件层"
        H["布局组件"] --> I["侧边栏/顶栏"]
        H --> J["卡片/表格/弹窗"]
        K["业务组件"] --> L["日历/时间线/图表"]
        K --> M["详情抽屉/标签页"]
    end
    A --> F
    A --> H
    A --> K
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3
- **路由管理**：React Router DOM@6
- **状态管理**：Zustand
- **图标库**：Lucide React
- **数据方案**：前端 Mock 数据，无需后端服务
- **UI 组件**：自研组件库，基于 Tailwind CSS 封装

## 3. 路由定义

| 路由 | 页面 | 功能 |
|------|------|------|
| / | 剧目库 | 剧目列表、唱段资料、剧目详情 |
| /schedule | 演出排期 | 日历排期、场次管理、妆造排班、乐队安排、技术对接 |
| /staff | 人员行当 | 演职人员列表、人员详情、行当分类 |
| /costumes | 行头道具 | 戏服盔头台账、道具运输、库存盘点 |
| /tour | 巡演安排 | 巡演路线、食宿管理、演出评价 |
| /ticketing | 票务对接 | 票务分账、售票数据、渠道管理 |
| /finance | 收支结算 | 收支总览、财务明细、报表导出 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    OPERA {
        string id PK
        string name
        string category
        int duration
        string description
        string coverImage
        string[] roles
        string createdAt
    }
    ARIA {
        string id PK
        string operaId FK
        string name
        string scene
        string mainPerformer
        string[] instruments
        string audioUrl
    }
    PERFORMANCE {
        string id PK
        string operaId FK
        datetime startTime
        datetime endTime
        string venue
        string city
        string status
        string tourId FK
    }
    STAFF {
        string id PK
        string name
        string roleType
        string avatar
        int age
        string[] skills
        string status
        string contractEndDate
    }
    CASTING {
        string id PK
        string performanceId FK
        string staffId FK
        string role
        string makeupArtist
        datetime makeupTime
    }
    BAND {
        string id PK
        string performanceId FK
        string staffId FK
        string instrument
        string part
    }
    COSTUME {
        string id PK
        string name
        string category
        string size
        string status
        string imageUrl
        int stock
    }
    TRANSPORT {
        string id PK
        string tourId FK
        string costumeIds
        string method
        string responsible
        datetime departureTime
    }
    TOUR {
        string id PK
        string name
        date startDate
        date endDate
        string[] cities
    }
    LODGING {
        string id PK
        string tourId FK
        string city
        string hotel
        string dining
        datetime checkIn
        datetime checkOut
    }
    TICKET {
        string id PK
        string performanceId FK
        string channel
        decimal price
        int quantitySold
        int totalQuantity
        decimal splitRatio
    }
    TRANSACTION {
        string id PK
        string tourId FK
        string type
        string category
        decimal amount
        string description
        date date
    }
    REVIEW {
        string id PK
        string performanceId FK
        string source
        decimal rating
        string content
    }
```

### 4.2 核心类型定义

```typescript
// 剧目
interface Opera {
  id: string;
  name: string;
  category: '京剧' | '昆曲' | '越剧' | '豫剧' | '黄梅戏' | string;
  duration: number;
  description: string;
  coverImage: string;
  roles: string[];
  arias: Aria[];
  createdAt: string;
}

// 唱段
interface Aria {
  id: string;
  operaId: string;
  name: string;
  scene: string;
  mainPerformer: string;
  instruments: string[];
  audioUrl?: string;
}

// 演出场次
interface Performance {
  id: string;
  operaId: string;
  operaName: string;
  startTime: string;
  endTime: string;
  venue: string;
  city: string;
  status: '待排' | '筹备中' | '已确认' | '演出中' | '已完成' | '已取消';
  tourId?: string;
  castings: Casting[];
  band: BandMember[];
  techRequirements: TechRequirement[];
}

// 演员妆造
interface Casting {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  makeupArtist: string;
  makeupTime: string;
  costumes: string[];
}

// 乐队成员
interface BandMember {
  id: string;
  staffId: string;
  staffName: string;
  instrument: string;
  part: string;
}

// 舞台技术
interface TechRequirement {
  id: string;
  category: '灯光' | '音响' | '机械' | '布景';
  name: string;
  quantity: number;
  note?: string;
}

// 人员
interface Staff {
  id: string;
  name: string;
  roleType: '生' | '旦' | '净' | '末' | '丑' | '乐师' | '化妆师' | '舞美' | '后勤';
  avatar: string;
  age: number;
  gender: '男' | '女';
  skills: string[];
  status: '在职' | '休假' | '借调' | '离职';
  phone: string;
  bio: string;
  contractEndDate: string;
}

// 行头道具
interface Costume {
  id: string;
  name: string;
  category: '戏服' | '盔头' | '道具' | '鞋履' | '配饰';
  subCategory: string;
  size: string;
  status: '完好' | '需维修' | '借出中' | '已损耗';
  imageUrl: string;
  stock: number;
  location: string;
  lastMaintenance: string;
  remark?: string;
}

// 巡演
interface Tour {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  cities: CityStop[];
  status: '筹备中' | '进行中' | '已完成';
}

interface CityStop {
  id: string;
  city: string;
  venue: string;
  arrivalDate: string;
  departureDate: string;
  hotel: string;
  dining: string;
}

// 票务
interface TicketRecord {
  id: string;
  performanceId: string;
  channel: string;
  priceTier: string;
  price: number;
  quantitySold: number;
  totalQuantity: number;
  splitRatio: number;
  settlementStatus: '待结算' | '结算中' | '已结算';
}

// 财务
interface Transaction {
  id: string;
  tourId: string;
  performanceId?: string;
  type: '收入' | '支出';
  category: string;
  amount: number;
  description: string;
  date: string;
  operator: string;
}

// 演出评价
interface Review {
  id: string;
  performanceId: string;
  source: '观众' | '媒体' | '内部';
  rating: number;
  content: string;
  author: string;
  date: string;
}
```

## 5. 项目目录结构

```
src/
├── components/          # 公共组件
│   ├── layout/         # 布局组件（Sidebar、Header、Layout）
│   ├── ui/             # UI基础组件（Card、Button、Table、Modal、Tag等）
│   └── business/       # 业务组件（Calendar、Timeline、StatCard等）
├── pages/              # 页面组件
│   ├── OperaLibrary/   # 剧目库
│   ├── Schedule/       # 演出排期
│   ├── Staff/          # 人员行当
│   ├── Costumes/       # 行头道具
│   ├── Tour/           # 巡演安排
│   ├── Ticketing/      # 票务对接
│   └── Finance/        # 收支结算
├── store/              # Zustand 状态管理
│   └── index.ts
├── types/              # TypeScript 类型定义
│   └── index.ts
├── mock/               # Mock 数据
│   ├── opera.ts
│   ├── staff.ts
│   ├── performance.ts
│   ├── costumes.ts
│   ├── tour.ts
│   ├── ticketing.ts
│   └── finance.ts
├── utils/              # 工具函数
│   ├── date.ts
│   └── format.ts
├── App.tsx
├── main.tsx
└── index.css
```
