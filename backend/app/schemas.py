"""
Pydantic 数据模式定义
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Generic, TypeVar

T = TypeVar('T')


class ApiResponse(BaseModel, Generic[T]):
    """
    通用 API 响应格式
    """
    code: int = 200
    message: str = "success"
    data: Optional[T] = None


# ==================== 任务相关模式 ====================

class TaskCreate(BaseModel):
    """
    创建任务请求
    """
    name: str


class TaskResponse(BaseModel):
    """
    任务响应
    """
    id: int
    name: str
    created_at: datetime
    pending_count: int
    backlog_hours: int
    created_at_timestamp: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# ==================== 服务相关模式 ====================

class ServiceResponse(BaseModel):
    """
    服务响应
    """
    id: int
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# ==================== 规则相关模式 ====================

class RuleResponse(BaseModel):
    """
    规则响应
    """
    id: int
    name: str
    description: Optional[str] = None
    enabled: bool
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# ==================== 认证相关模式 ====================

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class UserBase(BaseModel):
    username: str


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
