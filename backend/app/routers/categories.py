"""分类管理路由"""
from fastapi import APIRouter

from app.config import GENERATION_CATEGORIES

router = APIRouter(prefix="/api", tags=["categories"])


@router.get("/categories")
async def get_categories():
    """获取所有生成分类"""
    return {"success": True, "categories": GENERATION_CATEGORIES}


@router.get("/categories/{category_id}")
async def get_category_detail(category_id: str):
    """获取单个分类详情"""
    category = GENERATION_CATEGORIES.get(category_id)
    if not category:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="分类不存在")
    return {"success": True, "category": category}
