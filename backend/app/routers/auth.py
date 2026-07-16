"""认证路由"""
from fastapi import APIRouter, HTTPException, Depends
from app.models.auth_schemas import UserRegister, UserLogin, TokenResponse, UserInfo
from app.services.auth import create_user, authenticate_user, create_jwt
from app.dependencies.auth import get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
async def register(body: UserRegister):
    """用户注册"""
    user = create_user(body.username, body.password)
    if not user:
        raise HTTPException(status_code=409, detail="用户名已存在")

    token = create_jwt(user["id"], user["username"])
    return TokenResponse(access_token=token, username=user["username"])


@router.post("/login", response_model=TokenResponse)
async def login(body: UserLogin):
    """用户登录"""
    user, error_type = authenticate_user(body.username, body.password)
    if error_type == "not_found":
        raise HTTPException(status_code=404, detail="该账号不存在")
    if error_type == "wrong_password":
        raise HTTPException(status_code=401, detail="密码错误")

    token = create_jwt(user["id"], user["username"])
    return TokenResponse(access_token=token, username=user["username"])


@router.get("/me", response_model=UserInfo)
async def me(current_user: dict = Depends(get_current_user)):
    """获取当前用户信息"""
    return UserInfo(id=current_user["id"], username=current_user["username"])
