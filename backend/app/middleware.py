"""
审计日志中间件
自动记录所有用户操作行为，包括增删改查等操作
"""
from fastapi import Request, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request as StarletteRequest
from app.database import SessionLocal
from app.services.audit_service import AuditService
from app.schemas import AuditLogCreate
from app.auth import verify_token
import json
from datetime import datetime


class AuditLogMiddleware(BaseHTTPMiddleware):
    """
    审计日志中间件
    自动记录所有 HTTP 请求的操作日志
    """

    def __init__(self, app):
        super().__init__(app)
        self.pathPatterns = [
            {
                "pattern": "/api/tasks",
                "resourceType": "task",
                "sensitiveMethods": ["DELETE"]
            },
            {
                "pattern": "/api/services",
                "resourceType": "service",
                "sensitiveMethods": ["DELETE", "POST"]
            },
            {
                "pattern": "/api/rules",
                "resourceType": "rule",
                "sensitiveMethods": ["DELETE", "PUT", "POST"]
            },
            {
                "pattern": "/api/auth/login",
                "resourceType": "auth",
                "sensitiveMethods": ["POST"]
            },
            {
                "pattern": "/api/auth/logout",
                "resourceType": "auth",
                "sensitiveMethods": ["POST"]
            },
            {
                "pattern": "/api/audit-logs",
                "resourceType": "audit_log",
                "sensitiveMethods": ["POST", "DELETE"]
            }
        ]

    def getOperationType(self, method: str) -> str:
        """
        根据 HTTP 方法获取操作类型
        :param method: HTTP 方法
        :return: 操作类型字符串
        """
        methodMap = {
            "GET": "read",
            "POST": "create",
            "PUT": "update",
            "PATCH": "update",
            "DELETE": "delete"
        }
        return methodMap.get(method.upper(), "read")

    def getResourceInfo(self, path: str, method: str) -> tuple:
        """
        从请求路径获取资源类型和是否敏感操作
        :param path: 请求路径
        :param method: HTTP 方法
        :return: (资源类型, 是否敏感, 资源ID)
        """
        resourceId = None
        resourceType = "other"
        isSensitive = False

        parts = path.split("/")
        for pattern in self.pathPatterns:
            if path.startswith(pattern["pattern"]):
                resourceType = pattern["resourceType"]
                if method.upper() in pattern["sensitiveMethods"]:
                    isSensitive = True
                if len(parts) > 3 and parts[3].isdigit():
                    resourceId = parts[3]
                break

        return resourceType, isSensitive, resourceId

    def extractRequestData(self, request: StarletteRequest) -> str:
        """
        提取请求数据用于日志记录（排除敏感信息）
        :param request: 请求对象
        :return: 请求数据 JSON 字符串
        """
        try:
            data = {
                "path": request.url.path,
                "method": request.method,
                "queryParams": dict(request.query_params)
            }
            return json.dumps(data, ensure_ascii=False)
        except Exception:
            return ""

    def getLogLevel(self, statusCode: int, isSensitive: bool) -> str:
        """
        根据响应状态和操作类型确定日志级别
        :param statusCode: 响应状态码
        :param isSensitive: 是否敏感操作
        :return: 日志级别
        """
        if statusCode >= 500:
            return "critical"
        elif statusCode >= 400:
            return "error"
        elif isSensitive:
            return "warning"
        else:
            return "info"

    def getStatus(self, statusCode: int) -> str:
        """
        根据响应状态码确定操作状态
        :param statusCode: 响应状态码
        :return: 状态字符串
        """
        if 200 <= statusCode < 300:
            return "success"
        else:
            return "failed"

    async def dispatch(self, request: Request, call_next):
        """
        中间件主要处理逻辑
        :param request: 请求对象
        :param call_next: 下一个处理函数
        :return: 响应对象
        """
        path = request.url.path
        method = request.method

        if not path.startswith("/api/") or path.startswith("/api/audit-logs") or path == "/":
            return await call_next(request)

        startTime = datetime.now()

        response = await call_next(request)

        endTime = datetime.now()
        duration = (endTime - startTime).total_seconds()

        resourceType, isSensitive, resourceId = self.getResourceInfo(path, method)
        operationType = self.getOperationType(method)
        logLevel = self.getLogLevel(response.status_code, isSensitive)
        status = self.getStatus(response.status_code)

        token = request.headers.get("Authorization")
        currentUser = None
        username = None
        userId = None

        if token and token.startswith("Bearer "):
            try:
                tokenValue = token.replace("Bearer ", "")
                currentUser = verify_token(tokenValue)
                if currentUser:
                    username = currentUser.username
                    userId = currentUser.id
            except Exception:
                pass

        ipAddress = request.client.host if request.client else None
        userAgent = request.headers.get("user-agent")

        details = self.extractRequestData(request)

        logData = AuditLogCreate(
            userId=userId,
            username=username,
            operationType=operationType,
            resourceType=resourceType,
            resourceId=resourceId,
            resourceName=None,
            details=details,
            ipAddress=ipAddress,
            userAgent=userAgent,
            status=status,
            logLevel=logLevel,
            isSensitive=isSensitive
        )

        try:
            db = SessionLocal()
            service = AuditService(db)
            service.createLog(logData)
            db.close()
        except Exception as e:
            print(f"记录审计日志失败: {e}")

        return response
