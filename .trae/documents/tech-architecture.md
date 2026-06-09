## 1. 架构设计

```mermaid
graph TB
    subgraph 前端 ["前端 React"]
        R["React + React Router"] --> CTX["AuthContext + useReducer"]
        R --> AX["axios 拦截器"]
        AX --> API["API 请求"]
    end

    subgraph 后端 ["后端 Express"]
        MW["中间件（鉴权/错误处理）"] --> RT["路由层"]
        RT --> CTRL["控制器层"]
        CTRL --> PRISMA["Prisma Client"]
    end

    subgraph 数据库 ["PostgreSQL"]
        DB["数据表"]
    end

    API --> MW
    PRISMA --> DB
```

## 2. 技术说明

- **前端**：React 18 + react-router-dom@6 + Tailwind CSS@3 + Vite
- **代码高亮**：react-syntax-highlighter
- **HTTP 客户端**：axios
- **状态管理**：React Context + useReducer（AuthContext 管理用户登录态）
- **图标**：lucide-react
- **后端**：Express@4 + cors + helmet
- **数据库**：PostgreSQL + Prisma ORM
- **鉴权**：JWT（jsonwebtoken）+ bcrypt 密码加密
- **初始化工具**：Vite

## 3. 路由定义

| 前端路由 | 用途 |
|----------|------|
| / | 首页 - 片段列表 |
| /login | 登录页 |
| /register | 注册页 |
| /snippets/:id | 片段详情页 |
| /snippets/new | 发布新片段 |
| /snippets/:id/edit | 编辑片段 |
| /search | 搜索页 |
| /users/:id | 个人主页 |

## 4. API 定义

### 4.1 鉴权 API

| 方法 | 路径 | 说明 | 请求体 | 响应 |
|------|------|------|--------|------|
| POST | /api/auth/register | 注册 | { username, email, password } | { token, user } |
| POST | /api/auth/login | 登录 | { email, password } | { token, user } |
| GET | /api/auth/me | 获取当前用户 | - | { user } |

### 4.2 片段 API

| 方法 | 路径 | 说明 | 参数 |
|------|------|------|------|
| GET | /api/snippets | 片段列表 | page, limit, language, tag, sort |
| GET | /api/snippets/:id | 片段详情 | - |
| POST | /api/snippets | 创建片段 | { title, description, code, language, tagIds[], newTags[] } |
| PUT | /api/snippets/:id | 更新片段 | 同创建 |
| DELETE | /api/snippets/:id | 删除片段 | - |
| GET | /api/snippets/search | 搜索 | q, sort, page, limit |

### 4.3 评论 API

| 方法 | 路径 | 说明 | 请求体 |
|------|------|------|--------|
| GET | /api/snippets/:id/comments | 评论列表 | - |
| POST | /api/snippets/:id/comments | 发表评论 | { content } |

### 4.4 点赞 API

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/snippets/:id/like | 点赞/取消赞 |
| GET | /api/snippets/:id/like-status | 查看点赞状态 |

### 4.5 标签 API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/tags | 所有标签 |

### 4.6 用户 API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users/:id | 用户信息+片段 |
| GET | /api/users/:id/stats | 用户统计（总赞数等） |

## 5. 服务端架构

```mermaid
graph LR
    REQ["HTTP 请求"] --> MW["中间件（auth / errorHandler）"]
    MW --> ROUTE["路由 routes/"]
    ROUTE --> CTRL["控制器 controllers/"]
    CTRL --> PRISMA["Prisma Client"]
    PRISMA --> DB["PostgreSQL"]
```

目录结构：
```
server/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── index.js          # 入口
│   ├── routes/            # 路由定义
│   ├── controllers/       # 业务逻辑
│   └── middleware/        # 鉴权 + 错误处理
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    User ||--o{ Snippet : "发布"
    User ||--o{ Comment : "评论"
    User ||--o{ Like : "点赞"
    Snippet ||--o{ Comment : "包含"
    Snippet ||--o{ Like : "收到"
    Snippet ||--o{ SnippetTag : "关联"
    Tag ||--o{ SnippetTag : "关联"

    User {
        int id PK
        string username UK
        string email UK
        string password
        datetime createdAt
        datetime updatedAt
    }

    Snippet {
        int id PK
        string title
        string description
        string code
        string language
        int authorId FK
        datetime createdAt
        datetime updatedAt
    }

    Comment {
        int id PK
        string content
        int snippetId FK
        int authorId FK
        datetime createdAt
        datetime updatedAt
    }

    Like {
        int id PK
        int snippetId FK
        int userId FK
        datetime createdAt
    }

    Tag {
        int id PK
        string name UK
    }

    SnippetTag {
        int snippetId FK
        int tagId FK
    }
```

### 6.2 Prisma Schema

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        Int       @id @default(autoincrement())
  username  String    @unique
  email     String    @unique
  password  String
  snippets  Snippet[]
  comments  Comment[]
  likes     Like[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

model Snippet {
  id          Int          @id @default(autoincrement())
  title       String
  description String?
  code        String
  language    String
  authorId    Int
  author      User         @relation(fields: [authorId], references: [id])
  comments    Comment[]
  likes       Like[]
  tags        SnippetTag[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([authorId])
  @@index([language])
  @@index([createdAt])
}

model Comment {
  id        Int      @id @default(autoincrement())
  content   String
  snippetId Int
  snippet   Snippet  @relation(fields: [snippetId], references: [id], onDelete: Cascade)
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([snippetId])
}

model Like {
  id        Int      @id @default(autoincrement())
  snippetId Int
  snippet   Snippet  @relation(fields: [snippetId], references: [id], onDelete: Cascade)
  userId    Int
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())

  @@unique([snippetId, userId])
  @@index([snippetId])
}

model Tag {
  id       Int          @id @default(autoincrement())
  name     String       @unique
  snippets SnippetTag[]
}

model SnippetTag {
  snippetId Int
  snippet   Snippet @relation(fields: [snippetId], references: [id], onDelete: Cascade)
  tagId     Int
  tag       Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([snippetId, tagId])
}
```
