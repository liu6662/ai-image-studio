"""应用入口"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import init_db
from app.routers import generation, categories, auth

app = FastAPI(
    title="AI 图像工坊",
    description="基于火山方舟引擎的 AI 图片生成与编辑工具",
    version="1.0.0",
)


@app.on_event("startup")
async def startup():
    init_db()

# CORS 配置（允许前端跨域访问）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(generation.router)
app.include_router(categories.router)
app.include_router(auth.router)

# 挂载静态文件（生成的图片）
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def root():
    return {
        "message": "AI 图像工坊 API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
