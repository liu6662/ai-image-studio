"""应用配置管理"""
import os
from dotenv import load_dotenv

load_dotenv()

# 火山方舟配置
ARK_API_KEY = os.getenv("ARK_API_KEY", "")
ARK_BASE_URL = "https://ark.cn-beijing.volces.com/api/v3"

# 模型配置
IMAGE_MODEL = os.getenv("IMAGE_MODEL", "doubao-seedream-4-5-251128")

# 服务配置
PORT = int(os.getenv("PORT", "8000"))
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "static/generated")

# JWT 配置
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-secret-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# 数据库配置
DATABASE_PATH = os.getenv("DATABASE_PATH", "data/app.db")

# 支持的图片尺寸
SUPPORTED_SIZES = ["1K", "2K", "3K", "4K"]
SUPPORTED_FORMATS = ["png", "jpeg"]

# 生成分类配置
GENERATION_CATEGORIES = {
    "style-transfer": {
        "name": "🎨 风格转换",
        "description": "将照片转换为不同艺术风格",
        "subcategories": [
            {"id": "anime", "name": "动漫风", "prompt_prefix": "anime style, studio ghibli aesthetic, "},
            {"id": "oil-painting", "name": "油画风", "prompt_prefix": "oil painting style, thick brushstrokes, canvas texture, "},
            {"id": "watercolor", "name": "水彩风", "prompt_prefix": "watercolor painting style, soft colors, flowing edges, "},
            {"id": "sketch", "name": "素描风", "prompt_prefix": "pencil sketch style, detailed line art, monochrome, "},
            {"id": "cyberpunk", "name": "赛博朋克", "prompt_prefix": "cyberpunk style, neon lights, futuristic city, "},
            {"id": "vintage-film", "name": "复古胶片", "prompt_prefix": "vintage film photography style, film grain, retro colors, "},
        ],
    },
    "photo-enhancement": {
        "name": "🖼️ 照片增强",
        "description": "提升照片质量和视觉效果",
        "subcategories": [
            {"id": "quality-enhance", "name": "画质增强", "prompt_prefix": "high quality, super resolution, sharp details, professional photography, "},
            {"id": "old-photo-restore", "name": "老照片修复", "prompt_prefix": "restored old photograph, cleaned up, vibrant colors, detailed, "},
            {"id": "color-optimize", "name": "色彩优化", "prompt_prefix": "vivid colors, professional color grading, cinematic lighting, "},
            {"id": "hdr-effect", "name": "HDR效果", "prompt_prefix": "HDR photography style, high dynamic range, dramatic lighting, "},
        ],
    },
    "creative-generation": {
        "name": "✨ 创意生成",
        "description": "根据文字描述创造全新图像",
        "subcategories": [
            {"id": "text-to-image", "name": "文生图", "prompt_prefix": ""},
            {"id": "avatar-generator", "name": "头像生成", "prompt_prefix": "professional avatar, portrait photography, studio lighting, "},
            {"id": "poster-design", "name": "海报设计", "prompt_prefix": "movie poster design, cinematic composition, dramatic, "},
            {"id": "illustration", "name": "插画创作", "prompt_prefix": "digital illustration, concept art, trending on artstation, "},
        ],
    },
    "smart-edit": {
        "name": "🔧 智能编辑",
        "description": "对照片进行智能编辑和修改",
        "subcategories": [
            {"id": "background-replace", "name": "背景替换", "prompt_prefix": "replace background with ", "supports_image": True},
            {"id": "style-migration", "name": "风格迁移", "prompt_prefix": "", "supports_image": True},
            {"id": "image-expand", "name": "图片扩展", "prompt_prefix": "outpainting, expand the image, seamless extension, ", "supports_image": True},
            {"id": "portrait-beautify", "name": "人像美化", "prompt_prefix": "beautiful portrait, soft skin, professional retouch, ", "supports_image": True},
        ],
    },
    "id-photo": {
        "name": "📸 证件照",
        "description": "生成标准证件照，支持尺寸/底色/服装自定义",
        "subcategories": [
            {"id": "id-upload", "name": "上传照片制作", "prompt_prefix": "ID photo, passport photo, ", "supports_image": True},
            {"id": "id-generate", "name": "AI生成人像", "prompt_prefix": "ID photo, passport photo, professional headshot, studio lighting, front-facing, neutral expression, looking at camera, ", "supports_image": False},
        ],
    },
}
