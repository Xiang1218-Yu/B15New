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


# ==================== 审计日志相关模式 ====================

class AuditLogResponse(BaseModel):
    """
    审计日志响应
    """
    id: int
    username: str
    action: str
    resourceType: str
    resourceId: Optional[int] = None
    description: str
    ipAddress: Optional[str] = None
    isSensitive: bool
    alertLevel: str
    isArchived: bool
    archivedAt: Optional[datetime] = None
    createdAt: Optional[datetime] = None

    class Config:
        from_attributes = True


class AuditLogQuery(BaseModel):
    """
    审计日志查询参数
    """
    # 关键词搜索（匹配描述、用户名）
    keyword: Optional[str] = None
    # 操作类型筛选：create / read / update / delete
    action: Optional[str] = None
    # 资源类型筛选：task / service / rule 等
    resourceType: Optional[str] = None
    # 操作用户筛选
    username: Optional[str] = None
    # 是否仅查看敏感操作
    isSensitive: Optional[bool] = None
    # 是否仅查看已归档
    isArchived: Optional[bool] = None
    # 开始时间
    startTime: Optional[datetime] = None
    # 结束时间
    endTime: Optional[datetime] = None
    # 页码（从 1 开始）
    page: int = 1
    # 每页条数
    pageSize: int = 20


class AuditLogPageResult(BaseModel):
    """
    审计日志分页结果
    """
    items: List[AuditLogResponse]
    total: int
    page: int
    pageSize: int
    totalPages: int


class ArchiveRequest(BaseModel):
    """
    日志归档请求
    """
    # 归档此日期之前的日志
    beforeDate: datetime


class CleanupRequest(BaseModel):
    """
    日志清理请求
    """
    # 清理此日期之前的已归档日志
    beforeDate: datetime


class SensitiveAlertResponse(BaseModel):
    """
    敏感操作告警响应
    """
    id: int
    username: str
    action: str
    resourceType: str
    resourceId: Optional[int] = None
    description: str
    alertLevel: str
    createdAt: Optional[datetime] = None

    class Config:
        from_attributes = True
