"""认证依赖注入"""
from fastapi import Depends, HTTPException, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
from app.services.auth import decode_jwt, get_user_by_id

security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    """从 Authorization header 获取当前用户（严格模式）"""
    if not credentials:
        raise HTTPException(status_code=401, detail="请先登录")

    payload = decode_jwt(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="登录已过期，请重新登录")

    user_id = payload.get("user_id")
    user = get_user_by_id(user_id) if user_id else None
    if not user:
        raise HTTPException(status_code=401, detail="用户不存在")

    return user


def get_current_user_from_query(
    token: Optional[str] = None,
    authorization: Optional[str] = Header(None),
) -> dict:
    """从 query param (?token=) 或 Authorization header 获取当前用户（宽松模式，用于图片加载）"""
    token_value = None

    if authorization and authorization.startswith("Bearer "):
        token_value = authorization[7:]
    elif token:
        token_value = token

    if not token_value:
        raise HTTPException(status_code=401, detail="请先登录")

    payload = decode_jwt(token_value)
    if not payload:
        raise HTTPException(status_code=401, detail="登录已过期")

    user_id = payload.get("user_id")
    user = get_user_by_id(user_id) if user_id else None
    if not user:
        raise HTTPException(status_code=401, detail="用户不存在")

    return user
