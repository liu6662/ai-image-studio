"""火山方舟 - 图片生成服务"""
import base64
import hashlib
import json
import time
import os
import httpx
from typing import Optional, Tuple

from app.config import (
    ARK_API_KEY,
    ARK_BASE_URL,
    IMAGE_MODEL,
    OUTPUT_DIR,
    SUPPORTED_SIZES,
    SUPPORTED_FORMATS,
)


class VolcanoArkService:
    """火山方舟图片生成服务"""

    def __init__(self):
        self.api_key = ARK_API_KEY
        self.base_url = ARK_BASE_URL
        self.model = IMAGE_MODEL
        self.output_dir = OUTPUT_DIR
        os.makedirs(self.output_dir, exist_ok=True)

    def _user_dir(self, user_id: int) -> str:
        """获取用户专属的存储目录"""
        d = os.path.join(self.output_dir, str(user_id))
        os.makedirs(d, exist_ok=True)
        return d

    def _build_prompt(
        self,
        user_prompt: str,
        category_id: Optional[str] = None,
        subcategory_config: Optional[dict] = None,
    ) -> str:
        """构建完整的提示词（拼接分类前缀）"""
        prompt = user_prompt
        if subcategory_config and subcategory_config.get("prompt_prefix"):
            prefix = subcategory_config["prompt_prefix"]
            if user_prompt.strip():
                prompt = prefix + user_prompt
            else:
                prompt = prefix + "masterpiece, best quality"
        return prompt

    def _validate_params(self, size: str, output_format: str) -> Tuple[bool, Optional[str]]:
        """参数校验"""
        if size not in SUPPORTED_SIZES:
            return False, f"不支持的尺寸: {size}，支持的尺寸: {SUPPORTED_SIZES}"
        if output_format not in SUPPORTED_FORMATS:
            return False, f"不支持的格式: {output_format}，支持的格式: {SUPPORTED_FORMATS}"
        if not self.api_key:
            return False, "ARK_API_KEY 未配置，请在 backend/.env 中设置"
        return True, None

    async def generate_image(
        self,
        prompt: str,
        user_id: int,
        category_id: Optional[str] = None,
        subcategory_config: Optional[dict] = None,
        reference_image: Optional[str] = None,
        size: str = "2K",
        output_format: str = "png",
        watermark: bool = False,
    ) -> dict:
        """调用火山方舟 API 生成图片"""
        valid, error_msg = self._validate_params(size, output_format)
        if not valid:
            return {"success": False, "error": error_msg}

        full_prompt = self._build_prompt(prompt, category_id, subcategory_config)

        payload = {
            "model": self.model,
            "prompt": full_prompt,
            "size": size,
            "watermark": watermark,
            "response_format": "b64_json",
        }

        if reference_image:
            payload["image"] = reference_image

        try:
            import json
            payload_json = json.dumps(payload, ensure_ascii=False)
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(
                    f"{self.base_url}/images/generations",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {self.api_key}",
                    },
                    content=payload_json,
                )

                if response.status_code != 200:
                    error_detail = response.text
                    try:
                        error_json = response.json()
                        error_detail = error_json.get("error", {}).get("message", response.text)
                    except Exception:
                        pass
                    return {"success": False, "error": f"API 调用失败 (HTTP {response.status_code}): {error_detail}"}

                result = response.json()

                data_list = result.get("data", [])
                if not data_list:
                    return {"success": False, "error": "API 未返回图片数据"}

                image_b64 = data_list[0].get("b64_json", "")
                if not image_b64:
                    image_url = data_list[0].get("url", "")
                    if image_url:
                        image_b64 = await self._download_image_to_b64(image_url, client)

                if not image_b64:
                    return {"success": False, "error": "未能获取到图片数据"}

                filename = self._save_image(image_b64, output_format, user_id, prompt=full_prompt, user_prompt=prompt)

                return {
                    "success": True,
                    "image_base64": image_b64,
                    "filename": filename,
                    "prompt": full_prompt,
                    "size": result.get("data", [{}])[0].get("size", size),
                    "usage": result.get("usage", {}),
                }

        except httpx.TimeoutException:
            return {"success": False, "error": "请求超时，图片生成需要较长时间，请重试"}
        except Exception as e:
            return {"success": False, "error": f"生成失败: {str(e)}"}

    async def _download_image_to_b64(self, url: str, client: httpx.AsyncClient) -> str:
        """下载远程图片并转为 base64"""
        try:
            resp = await client.get(url)
            if resp.status_code == 200:
                return base64.b64encode(resp.content).decode("utf-8")
        except Exception:
            pass
        return ""

    def _save_image(self, image_b64: str, output_format: str, user_id: int, prompt: str = "", user_prompt: str = "") -> str:
        """将 base64 图片保存到用户专属目录"""
        timestamp = int(time.time() * 1000)
        hash_str = hashlib.md5(image_b64[:100].encode()).hexdigest()[:8]
        filename = f"generated_{timestamp}_{hash_str}.{output_format}"
        user_dir = self._user_dir(user_id)
        filepath = os.path.join(user_dir, filename)

        image_bytes = base64.b64decode(image_b64)
        with open(filepath, "wb") as f:
            f.write(image_bytes)

        meta = {
            "prompt": prompt,
            "user_prompt": user_prompt,
            "model": self.model,
            "created_at": timestamp / 1000,
        }
        meta_path = os.path.join(user_dir, f"{filename}.meta.json")
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)

        return filename

    def get_image_path(self, filename: str, user_id: int) -> Optional[str]:
        """获取用户专属目录下的图片路径"""
        filepath = os.path.join(self._user_dir(user_id), filename)
        if os.path.exists(filepath):
            return filepath
        return None

    def _scan_dir(self, dir_path: str) -> list[dict]:
        """扫描目录中的图片文件，返回图片信息列表"""
        images = []
        if not os.path.exists(dir_path):
            return images
        for f in os.listdir(dir_path):
            filepath = os.path.join(dir_path, f)
            if not f.endswith(('.png', '.jpeg', '.jpg')):
                continue
            if os.path.isdir(filepath):
                continue
            prompt = ""
            user_prompt = ""
            meta_path = os.path.join(dir_path, f"{f}.meta.json")
            if os.path.exists(meta_path):
                try:
                    with open(meta_path, "r", encoding="utf-8") as mf:
                        meta = json.load(mf)
                        prompt = meta.get("prompt", "")
                        user_prompt = meta.get("user_prompt", "")
                except Exception:
                    pass
            images.append({
                "filename": f,
                "size": os.path.getsize(filepath),
                "created_at": os.path.getctime(filepath),
                "url": f"/api/images/{f}",
                "prompt": prompt,
                "user_prompt": user_prompt,
            })
        return images

    def list_generated_images(self, offset: int = 0, limit: int = 12, user_id: int = 0) -> dict:
        """列出用户已生成的图片"""
        images = self._scan_dir(self._user_dir(user_id))
        images.sort(key=lambda x: x["created_at"], reverse=True)
        total = len(images)

        return {
            "images": images[offset:offset + limit],
            "total": total,
            "has_more": offset + limit < total,
        }

    def delete_image(self, filename: str, user_id: int) -> bool:
        """删除用户图片及其元数据"""
        if ".." in filename or "/" in filename or "\\" in filename:
            return False

        user_dir = self._user_dir(user_id)
        filepath = os.path.join(user_dir, filename)
        meta_path = os.path.join(user_dir, f"{filename}.meta.json")

        deleted = False
        if os.path.isfile(filepath):
            os.remove(filepath)
            deleted = True
        if os.path.exists(meta_path):
            os.remove(meta_path)
        return deleted


# 单例
volcano_service = VolcanoArkService()
