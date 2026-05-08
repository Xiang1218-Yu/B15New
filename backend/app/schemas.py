"""
Pydantic 数据模式定义
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Generic, TypeVar, Any, Dict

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


# ==================== 审计日志相关模式 ====================

class AuditLogCreate(BaseModel):
    """
    创建审计日志请求
    """
    userId: Optional[int] = None
    username: Optional[str] = None
    operationType: str
    resourceType: str
    resourceId: Optional[str] = None
    resourceName: Optional[str] = None
    details: Optional[str] = None
    ipAddress: Optional[str] = None
    userAgent: Optional[str] = None
    status: str = "success"
    logLevel: str = "info"
    isSensitive: bool = False


class AuditLogResponse(BaseModel):
    """
    审计日志响应
    """
    id: int
    userId: Optional[int] = None
    username: Optional[str] = None
    operationType: str
    resourceType: str
    resourceId: Optional[str] = None
    resourceName: Optional[str] = None
    details: Optional[str] = None
    ipAddress: Optional[str] = None
    userAgent: Optional[str] = None
    status: str
    logLevel: str
    isSensitive: bool
    createdAt: datetime
    isArchived: bool
    archivedAt: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class AuditLogFilter(BaseModel):
    """
    审计日志筛选条件
    """
    username: Optional[str] = None
    operationType: Optional[str] = None
    resourceType: Optional[str] = None
    resourceId: Optional[str] = None
    status: Optional[str] = None
    logLevel: Optional[str] = None
    isSensitive: Optional[bool] = None
    isArchived: Optional[bool] = None
    startDate: Optional[datetime] = None
    endDate: Optional[datetime] = None
    keyword: Optional[str] = None


class PaginatedResponse(BaseModel, Generic[T]):
    """
    分页响应格式
    """
    items: List[T]
    total: int
    page: int
    pageSize: int
    totalPages: int


class AlertLogResponse(BaseModel):
    """
    告警日志响应
    """
    id: int
    username: Optional[str] = None
    operationType: str
    resourceType: str
    resourceName: Optional[str] = None
    logLevel: str
    details: Optional[str] = None
    createdAt: datetime
    
    class Config:
        from_attributes = True


class ArchiveSummary(BaseModel):
    """
    归档摘要
    """
    archivedCount: int
    beforeDate: datetime
    isArchived: bool = True
