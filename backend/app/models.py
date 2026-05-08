"""
数据模型定义
"""
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, Enum, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum


class OperationType(str, enum.Enum):
    """
    操作类型枚举
    """
    CREATE = "create"
    READ = "read"
    UPDATE = "update"
    DELETE = "delete"
    LOGIN = "login"
    LOGOUT = "logout"


class LogLevel(str, enum.Enum):
    """
    日志级别枚举
    """
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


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


class User(Base):
    """
    用户模型
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    hashed_password = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())


class AuditLog(Base):
    """
    审计日志模型
    记录所有用户操作行为，支持审计追踪
    """
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    userId = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    username = Column(String(50), nullable=True, index=True)
    operationType = Column(String(20), nullable=False, index=True)
    resourceType = Column(String(50), nullable=False, index=True)
    resourceId = Column(String(100), nullable=True)
    resourceName = Column(String(255), nullable=True)
    details = Column(Text, nullable=True)
    ipAddress = Column(String(50), nullable=True)
    userAgent = Column(String(255), nullable=True)
    status = Column(String(20), nullable=False, default="success")
    logLevel = Column(String(20), nullable=False, default="info", index=True)
    isSensitive = Column(Boolean, nullable=False, default=False, index=True)
    createdAt = Column(DateTime, nullable=False, server_default=func.now(), index=True)
    isArchived = Column(Boolean, nullable=False, default=False, index=True)
    archivedAt = Column(DateTime, nullable=True)
    
    user = relationship("User", backref="auditLogs")
