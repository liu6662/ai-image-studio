# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

AI 图像工坊 — 基于火山方舟引擎（即梦 Seedream 模型）的 AI 图片生成与编辑工具。支持文生图、图生图、风格转换、照片增强、证件照制作等模式。

## 启动命令

```bash
# 后端
cd backend
pip install -r requirements.txt
cp .env.example .env   # 编辑填入 ARK_API_KEY
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 前端
cd frontend
npm install
npm run dev             # 启动开发服务器 (localhost:3000)，自动代理到后端 8000
```

其他前端命令：

| 命令 | 说明 |
|------|------|
| `npm run dev` | Vite 开发服务器 |
| `npm run build` | `tsc -b && vite build` 生产构建 |
| `npm run lint` | oxlint 代码检查 |
| `npm run preview` | 预览生产构建 |

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 19 + TypeScript 6.0 + Vite 8 + TailwindCSS 4 |
| 后端 | Python FastAPI + Uvicorn |
| AI 引擎 | 火山方舟 — 即梦 Seedream 4.5 (`doubao-seedream-4-5-251128`) |
| 数据库 | SQLite（仅用于用户认证，`data/app.db`）|
| 认证 | JWT (HS256) + bcrypt 密码哈希 |

## 架构

### 后端 (backend/)

```
app/
├── main.py              # FastAPI 入口：CORS、路由注册、静态文件挂载、startup 事件
├── config.py             # 所有配置集中管理：API Key、模型、JWT、分类定义
├── database.py           # SQLite 初始化 + get_db() 连接工厂
├── models/
│   ├── schemas.py        # 图片生成相关 Pydantic 模型
│   └── auth_schemas.py   # 注册/登录 Pydantic 模型（含 field_validator）
├── services/
│   ├── volcano_ark.py    # 火山方舟 SDK 封装：生成、保存、历史、删除
│   └── auth.py           # 密码哈希、JWT 签发/解码、用户 CRUD（原始 SQL）
├── routers/
│   ├── generation.py     # POST /api/generate, GET /api/images/{fn}, /api/history 等
│   ├── categories.py     # GET /api/categories
│   └── auth.py           # POST /api/auth/register, /api/auth/login, GET /api/auth/me
└── dependencies/
    └── auth.py           # JWT 依赖注入：get_current_user (header) 和 get_current_user_from_query (支持 ?token=)
```

关键设计决策：
- `volcano_service` 是模块级单例，所有路由直接引用
- 生成图片以 base64 形式返回，同时保存到 `static/generated/{user_id}/`，每张图片附带 `.meta.json`（含 prompt、时间戳等）
- 图片访问接口使用 `?token=` query 参数认证（因为 `<img>` 标签无法设置 Authorization header）
- 分类配置是硬编码在 `config.py` 中的字典，不是数据库驱动

### 前端 (frontend/src/)

```
src/
├── App.tsx               # 路由：/ (Landing), /login, /register, /studio (受保护), /id-photo (受保护)
├── pages/
│   ├── Landing.tsx       # 首页：Hero + 功能卡片入口
│   ├── Home.tsx          # 主创作页：分类选择、提示词输入、图片上传、生成结果、历史画廊
│   ├── IDPhoto.tsx       # 证件照工坊：尺寸/底色/服装选择 + 上传或 AI 生成
│   ├── Login.tsx / Register.tsx
├── contexts/
│   └── AuthContext.tsx   # 认证状态管理：登录/注册/登出/切换账号，最多保存 2 个账号
├── services/
│   └── api.ts            # Axios 实例：baseURL=/api, 180s 超时, 自动附加 JWT, 401 自动跳转登录
├── components/
│   ├── Layout.tsx        # 全局布局：玻璃态 header + 导航 + 环境背景 + 视差装饰 + Footer
│   ├── CategorySelector.tsx
│   ├── ImageUploader.tsx
│   ├── ImageResult.tsx
│   ├── ImageCarousel.tsx
│   ├── HistoryGallery.tsx
│   ├── ImageViewer.tsx
│   ├── UserMenu.tsx
│   ├── AmbientBackground.tsx / MouseParallaxDecor.tsx
│   └── Footer.tsx
└── index.css             # Tailwind 入口 + 全局自定义样式
```

关键设计决策：
- Vite 开发服务器将 `/api` 和 `/static` 代理到 `http://localhost:8000`，无需 CORS 配置
- 使用 TailwindCSS 4 + `@tailwindcss/vite` 插件，无需 PostCSS 配置文件
- 使用 oxlint 而非 ESLint 进行 lint
- `AuthContext` 支持多账号：localStorage 存储最多 2 个 token，登出时自动切换到另一个
- API 层直接将 prompt 前缀拼接逻辑放在前端（从分类的 `prompt_prefix` 字段），后端也有独立的拼接逻辑

### 数据流

1. 用户选择分类/子分类 → 前端从 `GET /api/categories` 获取分类列表
2. 用户输入 prompt + 可选上传参考图 → `POST /api/generate`（multipart/form-data）
3. 后端拼接 prompt 前缀 → 调用火山方舟 API → 返回 base64 图片
4. 图片保存到 `static/generated/{user_id}/`，返回 filename
5. 前端通过 `GET /api/images/{filename}?token=xxx` 加载图片显示
6. 历史记录通过 `GET /api/history` 获取（扫描用户目录下的图片文件）

## 环境变量 (backend/.env)

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `ARK_API_KEY` | 火山方舟 API Key（必填） | — |
| `IMAGE_MODEL` | 图片生成模型 ID | `doubao-seedream-4-5-251128` |
| `PORT` | 后端端口 | `8000` |
| `JWT_SECRET_KEY` | JWT 签名密钥 | `dev-secret-change-in-production` |
| `DATABASE_PATH` | SQLite 数据库路径 | `data/app.db` |
| `OUTPUT_DIR` | 生成图片存储目录 | `static/generated` |
