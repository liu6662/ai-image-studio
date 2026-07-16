# 🎨 AI 图像工坊

基于**火山方舟引擎**（即梦 Seedream 模型）的 AI 图片生成与编辑工具。支持文生图、图生图、风格转换、照片增强等多种模式，生成的图片支持本地下载。

---

## ✨ 功能特性

- 🎨 **风格转换** — 动漫风 / 油画风 / 水彩风 / 素描 / 赛博朋克 / 复古胶片
- 🖼️ **照片增强** — 画质增强 / 老照片修复 / 色彩优化 / HDR 效果
- ✨ **创意生成** — 文生图 / 头像生成 / 海报设计 / 插画创作
- 🔧 **智能编辑** — 背景替换 / 风格迁移 / 图片扩展 / 人像美化
- 📷 **生成历史** — 自动保存生成记录，随时预览和下载
- ⬇️ **一键下载** — 原图一键下载到本地

---

## 🏗️ 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 19 + TypeScript + Vite + TailwindCSS |
| 后端 | Python FastAPI |
| AI 引擎 | 火山方舟 - 即梦 Seedream 4.5 |
| SDK | volcenginesdkarkruntime |

---

## 🚀 快速开始

### 前置要求

- Node.js >= 18
- Python >= 3.10
- 火山方舟 API Key（在 [火山方舟控制台](https://console.volcengine.com/ark) 创建）

### 1. 配置 API Key

```bash
cd backend
cp .env.example .env
# 编辑 .env 文件，填入你的 ARK_API_KEY
```

### 2. 启动后端

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

后端启动后访问 http://localhost:8000/docs 可查看 API 文档。

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端启动后访问 http://localhost:3000 即可使用。

---

## 📁 项目结构

```
ai-image-studio/
├── frontend/                    # React 前端
│   └── src/
│       ├── components/          # 组件
│       │   ├── Layout.tsx       # 页面布局
│       │   ├── CategorySelector.tsx  # 分类选择器
│       │   ├── ImageUploader.tsx     # 图片上传
│       │   ├── ImageResult.tsx       # 结果展示
│       │   └── HistoryGallery.tsx    # 历史画廊
│       ├── pages/
│       │   └── Home.tsx         # 主页面
│       ├── services/
│       │   └── api.ts           # API 调用封装
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css
├── backend/                     # Python 后端
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── config.py            # 配置与分类定义
│   │   ├── models/
│   │   │   └── schemas.py       # Pydantic 模型
│   │   ├── services/
│   │   │   └── volcano_ark.py   # 火山方舟 SDK 封装
│   │   └── routers/
│   │       ├── generation.py    # 图片生成路由
│   │       └── categories.py    # 分类路由
│   ├── static/generated/        # 生成的图片存储
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

---

## 🔑 获取 API Key

1. 访问 [火山方舟控制台](https://console.volcengine.com/ark)
2. 开通 **即梦 Seedream** 模型服务（新用户通常有 200 次免费额度）
3. 创建 API Key
4. 将 Key 填入 `backend/.env`

---

## 📝 支持的模型

| 模型 | Model ID | 说明 |
|------|----------|------|
| Seedream 4.5 | `doubao-seedream-4-5-251128` | 推荐，综合质量最佳 |
| Seedream 5.0 lite | `doubao-seedream-5-0-260128` | 最新版，支持组图 |
| Seedream 4.0 | `doubao-seedream-4-0-250828` | 成熟稳定 |

在 `backend/.env` 中修改 `IMAGE_MODEL` 即可切换。

---

## 📄 License

MIT
