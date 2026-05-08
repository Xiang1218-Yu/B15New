"""
审计日志 API 路由
提供日志查询、归档、清理和敏感告警等接口
归档与清理操作需要管理员权限
"""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    AuditLogQuery,
    AuditLogPageResult,
    AuditLogResponse,
    ArchiveRequest,
    CleanupRequest,
    SensitiveAlertResponse,
    ApiResponse,
)
from app.services.audit_log_service import AuditLogService
from app.auth import get_current_active_user, get_current_admin_user
from app.models import User
from typing import List

router = APIRouter(prefix="/api/audit-logs", tags=["审计日志"])


def getAuditLogService(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> AuditLogService:
    """
    获取审计日志服务实例
    """
    return AuditLogService(db)


@router.post("/query", response_model=ApiResponse[AuditLogPageResult])
async def queryAuditLogs(
    query: AuditLogQuery,
    service: AuditLogService = Depends(getAuditLogService),
):
    """
    高级搜索与筛选审计日志
    支持关键词、操作类型、资源类型、用户名、敏感标记、归档状态、时间范围等条件
    """
    result = service.queryLogs(query)
    return ApiResponse(code=200, message="success", data=result)


@router.get("/alerts", response_model=ApiResponse[List[SensitiveAlertResponse]])
async def getSensitiveAlerts(
    service: AuditLogService = Depends(getAuditLogService),
):
    """
    获取所有敏感操作告警列表
    """
    alerts = service.getSensitiveAlerts()
    return ApiResponse(code=200, message="success", data=alerts)


@router.post("/archive", response_model=ApiResponse[dict])
async def archiveLogs(
    request: ArchiveRequest,
    service: AuditLogService = Depends(getAuditLogService),
    current_user: User = Depends(get_current_admin_user),
):
    """
    归档指定日期之前的日志（需要管理员权限）
    """
    count = service.archiveLogs(request.beforeDate)
    return ApiResponse(
        code=200, message=f"成功归档 {count} 条日志", data={"archivedCount": count}
    )


@router.post("/cleanup", response_model=ApiResponse[dict])
async def cleanupLogs(
    request: CleanupRequest,
    service: AuditLogService = Depends(getAuditLogService),
    current_user: User = Depends(get_current_admin_user),
):
    """
    清理指定日期之前的已归档日志（需要管理员权限）
    """
    count = service.cleanupLogs(request.beforeDate)
    return ApiResponse(
        code=200, message=f"成功清理 {count} 条归档日志", data={"cleanedCount": count}
    )


@router.get("/export", response_model=ApiResponse[List[AuditLogResponse]])
async def exportLogs(
    service: AuditLogService = Depends(getAuditLogService),
):
    """
    导出所有未归档的审计日志
    """
    query = AuditLogQuery(isArchived=False, pageSize=10000)
    result = service.queryLogs(query)
    return ApiResponse(code=200, message="success", data=result.items)
