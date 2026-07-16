"""Pydantic 数据模型"""
from pydantic import BaseModel, Field
from typing import Optional, List


class ImageGenerationRequest(BaseModel):
    """图片生成请求"""
    prompt: str = Field(..., description="生成提示词", max_length=2000)
    category_id: Optional[str] = Field(None, description="分类ID")
    subcategory_id: Optional[str] = Field(None, description="子分类ID")
    reference_image: Optional[str] = Field(None, description="参考图Base64（图生图模式）")
    size: str = Field(default="2K", description="输出尺寸: 1K/2K/3K/4K")
    output_format: str = Field(default="png", description="输出格式: png/jpeg")
    watermark: bool = Field(default=False, description="是否添加水印")


class ImageGenerationResponse(BaseModel):
    """图片生成响应"""
    success: bool
    image_url: Optional[str] = None
    image_base64: Optional[str] = None
    filename: Optional[str] = None
    prompt: Optional[str] = None
    size: Optional[str] = None
    error: Optional[str] = None


class CategoryItem(BaseModel):
    """分类项"""
    id: str
    name: str
    description: str
    subcategories: List[dict]


class CategoriesResponse(BaseModel):
    """分类列表响应"""
    categories: List[dict]
