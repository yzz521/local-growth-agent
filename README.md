# Local Growth Agent

面向本地中小商家（首期聚焦美容美业）的 AI 获客代运营工作台。

## V0.1 已完成范围

- 工程初始化（Next.js App Router + TypeScript 严格模式 + Tailwind CSS）
- PostgreSQL + Prisma ORM 数据模型与初始迁移（`users`、`merchants`）
- 管理员登录与服务端会话权限隔离（Auth.js Credentials + JWT）
- 桌面端专业运营工作台布局与导航（工作台概览、商家管理）
- 商家管理模块（列表搜索/行业/状态筛选/分页、新建、详情、编辑、状态切换与归档）
- 统一错误处理、结构化日志与统一 API 返回结构
- AI Provider 适配层（DeepSeek）与独立提示词注册表基础结构
- Docker Compose 本地一键启动环境

## 目录结构

```text
src/
├── app/                    # Next.js App Router 页面与 API 路由（不直接访问数据库）
│   ├── (workspace)/        # 受保护的工作台页面（dashboard, merchants）
│   ├── api/                # REST API（health, auth, merchants）
│   └── login/              # 管理员登录页
├── components/             # UI 基础组件、工作台布局与商家表单/列表组件
├── lib/                    # 基础设施（env, db, logger, errors, api-response）
├── modules/                # 领域业务逻辑（auth, merchant, ai）
└── prompts/                # 独立提示词模板管理目录
prisma/
├── schema.prisma           # 数据库模型与枚举定义
├── migrations/             # Prisma 数据库迁移文件
└── seed.ts                 # 初始管理员账号初始化脚本
```

## 快速启动（Docker Compose 推荐）

1. 复制环境变量配置并按需修改：

```bash
cp .env.example .env
```

2. 启动 PostgreSQL 与应用服务（容器启动时会自动执行数据库迁移和初始管理员初始化）：

```bash
docker compose up -d --build
```

3. 访问工作台：

- 登录地址：`http://localhost:3001/login`
- 健康检查：`http://localhost:3001/api/health`
- 默认管理员账号（可在 `.env` 中修改）：
  - 邮箱：`admin@localgrowth.local`
  - 密码：`Admin@123456`

## 本地开发模式启动

1. 安装依赖并准备 `.env`：

```bash
npm install
cp .env.example .env
```

2. 仅启动 PostgreSQL 数据库（或使用本地已有 PostgreSQL）：

```bash
docker compose up -d postgres
```

3. 生成 Prisma Client、执行迁移并初始化管理员：

```bash
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

4. 启动开发服务器：

```bash
npm run dev
```

## 质量校验与测试命令

```bash
npm run typecheck   # TypeScript 严格类型检查
npm run lint        # ESLint 代码规范检查
npm run test        # Vitest 单元测试
npm run build       # Next.js 生产构建检查
```
