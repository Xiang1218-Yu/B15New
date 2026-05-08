"""
审计日志装饰器 - 自动记录增删改查等操作日志
在 API 路由函数上使用 @audit_log 装饰器即可自动记录操作行为
"""
from functools import wraps
from fastapi import Request
from app.database import SessionLocal
from app.services.audit_log_service import AuditLogService
from app.models import User
from typing import Optional
import inspect


def auditLog(
    action: str,
    resourceType: str,
    descriptionTemplate: str,
):
    """
    审计日志装饰器

    参数:
        action: 操作类型（create / read / update / delete）
        resourceType: 资源类型（task / service / rule 等）
        descriptionTemplate: 操作描述模板，支持 {username} / {resourceId} 占位符

    使用示例:
        @auditLog(action="create", resourceType="task", descriptionTemplate="用户 {username} 创建了任务")
        async def create_task(...):
            ...
    """

    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # 先执行原始函数
            result = await func(*args, **kwargs)

            # 执行完成后记录审计日志
            try:
                # 从依赖注入中获取当前用户
                currentUser = kwargs.get("current_user") or kwargs.get("service")
                username = "anonymous"

                # 尝试从不同位置提取用户名
                if isinstance(currentUser, User):
                    username = currentUser.username
                elif hasattr(currentUser, "username"):
                    username = currentUser.username

                # 尝试从路径参数中提取资源 ID
                resourceId = kwargs.get("task_id") or kwargs.get("service_id") or kwargs.get("rule_id")

                # 获取请求 IP
                ipAddress = None
                request = kwargs.get("request")
                if request and isinstance(request, Request):
                    ipAddress = request.client.host if request.client else None

                # 生成描述
                description = descriptionTemplate.format(
                    username=username,
                    resourceId=resourceId or "",
                )

                # 写入审计日志
                db = SessionLocal()
                try:
                    service = AuditLogService(db)
                    service.createLog(
                        username=username,
                        action=action,
                        resourceType=resourceType,
                        description=description,
                        resourceId=resourceId,
                        ipAddress=ipAddress,
                    )
                finally:
                    db.close()

            except Exception as e:
                # 日志记录失败不影响业务逻辑
                print(f"[AUDIT LOG ERROR] 审计日志记录失败: {e}")

            return result

        return wrapper

    return decorator
