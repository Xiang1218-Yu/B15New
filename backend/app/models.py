"""
数据模型定义
"""
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime


class Task(Base):
    """
    任务模型
    """
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    created_at = Column(DateTime, nullable=False)
    pending_count = Column(Integer, default=0)
    backlog_hours = Column(Integer, default=0)
    created_at_timestamp = Column(DateTime, server_default=func.now())


class Service(Base):
    """
    服务模型
    """
    __tablename__ = "services"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    icon = Column(String(50))
    status = Column(String(20), nullable=False)  # active, inactive, expired
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class Rule(Base):
    """
    规则模型
    """
    __tablename__ = "rules"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    enabled = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class AuditLog(Base):
    """
    审计日志模型 - 记录所有用户操作行为以支持审计追踪
    """
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    # 操作用户
    username = Column(String(50), nullable=False, index=True)
    # 操作类型：create / read / update / delete
    action = Column(String(20), nullable=False, index=True)
    # 操作目标资源类型：task / service / rule 等
    resourceType = Column(String(50), nullable=False, index=True)
    # 操作目标资源 ID
    resourceId = Column(Integer, nullable=True)
    # 操作描述
    description = Column(Text, nullable=False)
    # 请求 IP 地址
    ipAddress = Column(String(50), nullable=True)
    # 是否为敏感操作
    isSensitive = Column(Boolean, default=False, index=True)
    # 敏感操作告警级别：none / low / medium / high
    alertLevel = Column(String(10), default="none")
    # 是否已归档
    isArchived = Column(Boolean, default=False, index=True)
    # 归档时间
    archivedAt = Column(DateTime, nullable=True)
    # 操作时间
    createdAt = Column(DateTime, server_default=func.now(), index=True)


class User(Base):
    """
    用户模型
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    hashed_password = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    # 用户角色：admin / user
    role = Column(String(20), default="user")
    created_at = Column(DateTime, server_default=func.now())
