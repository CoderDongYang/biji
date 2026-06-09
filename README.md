# 笔记 - 代码片段社区

一个代码笔记 + 简单社区的 Web 应用，支持发布、浏览、搜索代码片段，并提供评论、点赞等社区互动功能。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + Vite + Tailwind CSS + react-router-dom |
| 后端 | Node.js + Express 4 |
| 数据库 | SQLite + Prisma ORM（零配置，无需安装数据库） |
| 鉴权 | JWT + bcrypt |
| HTTP | axios + Vite proxy |
| 高亮 | react-syntax-highlighter |
| 图标 | lucide-react |

## 前置条件

- Node.js >= 18
- npm 或 pnpm

> 数据库使用 SQLite，数据存储在 `server/prisma/dev.db` 文件中，无需安装任何外部数据库服务。

## 快速开始

### 1. 安装依赖

```bash
npm run setup
```

这会同时安装根目录、server 和 client 的依赖，并生成 Prisma Client。

### 2. 初始化数据库

```bash
npm run db:migrate
```

### 3. 填充示例数据（可选）

```bash
npm run db:seed
```

### 4. 启动开发服务器

```bash
npm run dev
```

这会同时启动：
- 后端 API 服务器：`http://localhost:3001`
- 前端开发服务器：`http://localhost:5173`

浏览器打开 `http://localhost:5173` 即可使用。

## 单独启动

```bash
# 仅启动后端
npm run dev:server

# 仅启动前端
npm run dev:client
```

## 环境变量

环境变量配置在 `server/.env` 文件中：

```env
DATABASE_URL=file:./dev.db
JWT_SECRET=your-secret-key-change-in-production-please
FRONTEND_URL=http://localhost:5173
PORT=3001
```

> 如需切换到 PostgreSQL，只需修改 `DATABASE_URL` 和 `server/prisma/schema.prisma` 中的 `provider` 为 `postgresql`。

## 项目结构

```
biji/
├── package.json            # 根目录脚本
├── server/
│   ├── .env                # 环境变量
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma   # 数据库模型定义
│   │   ├── dev.db          # SQLite 数据库文件
│   │   └── seed.js         # 示例数据
│   └── src/
│       ├── index.js        # 入口文件
│       ├── prisma.js       # 共享 Prisma Client
│       ├── routes/         # 路由定义
│       ├── controllers/    # 业务逻辑
│       └── middleware/     # 中间件
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── index.jsx       # 前端入口
│       ├── index.css       # Tailwind + 自定义样式
│       ├── App.jsx         # 路由配置
│       ├── api/axios.js    # axios 实例 + 拦截器
│       ├── context/        # AuthContext
│       ├── components/     # 通用组件
│       └── pages/          # 页面
```

## API 接口

### 鉴权
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录 |
| GET | /api/auth/me | 获取当前用户（需登录） |

### 代码片段
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/snippets | 列表（支持 page, limit, language, tag, sort） |
| GET | /api/snippets/search | 搜索（支持 q, sort, page, limit） |
| GET | /api/snippets/:id | 详情 |
| POST | /api/snippets | 创建（需登录） |
| PUT | /api/snippets/:id | 更新（需登录+作者） |
| DELETE | /api/snippets/:id | 删除（需登录+作者） |

### 评论
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/snippets/:id/comments | 评论列表 |
| POST | /api/snippets/:id/comments | 发表评论（需登录） |

### 点赞
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/snippets/:id/like | 点赞/取消赞（需登录） |

### 标签
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/tags | 所有标签 |

### 用户
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users/:id | 用户信息 + 片段列表 |

## 示例账号

seed 脚本会创建以下测试账号（密码均为 `123456`）：

| 用户名 | 邮箱 | 密码 |
|--------|------|------|
| user1 | user1@example.com | 123456 |
| user2 | user2@example.com | 123456 |
| user3 | user3@example.com | 123456 |
