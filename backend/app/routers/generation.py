"""图片生成路由"""
import base64
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.responses import FileResponse
from typing import Optional

from app.config import GENERATION_CATEGORIES
from app.models.schemas import ImageGenerationRequest, ImageGenerationResponse
from app.services.volcano_ark import volcano_service
from app.dependencies.auth import get_current_user, get_current_user_from_query

router = APIRouter(prefix="/api", tags=["generation"])


@router.post("/generate")
async def generate_image(
    prompt: str = Form(default="", description="用户提示词"),
    category_id: str = Form(default="creative-generation", description="分类ID"),
    subcategory_id: str = Form(default="text-to-image", description="子分类ID"),
    size: str = Form(default="2K", description="输出尺寸"),
    output_format: str = Form(default="png", description="输出格式"),
    reference_image: Optional[UploadFile] = File(None, description="参考图片（图生图模式）"),
    current_user: dict = Depends(get_current_user),
):
    """生成图片（支持文生图和图生图）"""
    # 获取子分类配置
    subcategory_config = None
    if category_id in GENERATION_CATEGORIES:
        for sub in GENERATION_CATEGORIES[category_id]["subcategories"]:
            if sub["id"] == subcategory_id:
                subcategory_config = sub
                break

    # 处理参考图
    ref_b64 = None
    if reference_image:
        try:
            image_bytes = await reference_image.read()
            size_mb = len(image_bytes) / (1024 * 1024)
            if size_mb > 10:
                raise HTTPException(
                    status_code=400,
                    detail=f"图片过大 ({size_mb:.1f}MB)，请上传小于 10MB 的图片"
                )
            raw_b64 = base64.b64encode(image_bytes).decode("utf-8")
            mime = (reference_image.content_type or "image/png").lower()
            if "jpeg" in mime or "jpg" in mime:
                mime = "image/jpeg"
            elif "png" not in mime and "webp" not in mime:
                mime = "image/png"
            ref_b64 = f"data:{mime};base64,{raw_b64}"
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=400, detail="参考图片读取失败")

    result = await volcano_service.generate_image(
        prompt=prompt,
        user_id=current_user["id"],
        category_id=category_id,
        subcategory_config=subcategory_config,
        reference_image=ref_b64,
        size=size,
        output_format=output_format,
        watermark=False,
    )

    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "生成失败"))

    return ImageGenerationResponse(
        success=True,
        image_base64=result.get("image_base64"),
        filename=result.get("filename"),
        prompt=result.get("prompt"),
        size=result.get("size"),
    )


@router.get("/images/{filename}")
async def get_image(
    filename: str,
    current_user: dict = Depends(get_current_user_from_query),
):
    """获取生成的图片文件"""
    filepath = volcano_service.get_image_path(filename, user_id=current_user["id"])
    if not filepath:
        raise HTTPException(status_code=404, detail="图片不存在")
    return FileResponse(filepath)


@router.get("/download/{filename}")
async def download_image(
    filename: str,
    current_user: dict = Depends(get_current_user_from_query),
):
    """下载生成的图片"""
    filepath = volcano_service.get_image_path(filename, user_id=current_user["id"])
    if not filepath:
        raise HTTPException(status_code=404, detail="图片不存在")
    return FileResponse(
        filepath,
        media_type="image/png",
        filename=filename,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/history")
async def get_history(
    offset: int = 0,
    limit: int = 12,
    current_user: dict = Depends(get_current_user),
):
    """获取生成历史（分页）"""
    result = volcano_service.list_generated_images(
        offset=offset, limit=limit, user_id=current_user["id"]
    )
    return {"success": True, **result}


@router.delete("/images/{filename}")
async def delete_image(
    filename: str,
    current_user: dict = Depends(get_current_user),
):
    """删除指定图片及其元数据"""
    ok = volcano_service.delete_image(filename, user_id=current_user["id"])
    if not ok:
        raise HTTPException(status_code=404, detail="图片不存在或删除失败")
    return {"success": True, "message": f"已删除 {filename}"}
