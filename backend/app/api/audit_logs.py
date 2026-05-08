"""
审计日志相关 API 路由
提供日志查询、筛选、统计和管理功能
"""
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    AuditLogResponse,
    AuditLogFilter,
    PaginatedResponse,
    ApiResponse,
    AlertLogResponse,
    ArchiveSummary
)
from app.services.audit_service import AuditService
from app.services.scheduler_service import schedulerService
from app.auth import get_current_active_user
from typing import Optional, List
from datetime import datetime
import math

router = APIRouter(prefix="/api/audit-logs", tags=["audit-logs"])


def getAuditService(
    db: Session = Depends(get_db),
    currentUser = Depends(get_current_active_user)
) -> AuditService:
    """
    获取审计服务实例
    :param db: 数据库会话
    :param currentUser: 当前登录用户
    :return: 审计服务实例
    """
    return AuditService(db)


@router.get("", response_model=ApiResponse[PaginatedResponse[AuditLogResponse]])
async def getAuditLogs(
    service: AuditService = Depends(getAuditService),
    page: int = Query(1, ge=1, description="页码"),
    pageSize: int = Query(20, ge=1, le=100, description="每页大小"),
    username: Optional[str] = Query(None, description="用户名"),
    operationType: Optional[str] = Query(None, description="操作类型"),
    resourceType: Optional[str] = Query(None, description="资源类型"),
    resourceId: Optional[str] = Query(None, description="资源ID"),
    status: Optional[str] = Query(None, description="状态"),
    logLevel: Optional[str] = Query(None, description="日志级别"),
    isSensitive: Optional[bool] = Query(None, description="是否敏感操作"),
    isArchived: Optional[bool] = Query(None, description="是否已归档"),
    startDate: Optional[datetime] = Query(None, description="开始日期"),
    endDate: Optional[datetime] = Query(None, description="结束日期"),
    keyword: Optional[str] = Query(None, description="关键词搜索")
):
    """
    获取审计日志列表，支持多条件筛选和分页
    """
    filterParams = AuditLogFilter(
        username=username,
        operationType=operationType,
        resourceType=resourceType,
        resourceId=resourceId,
        status=status,
        logLevel=logLevel,
        isSensitive=isSensitive,
        isArchived=isArchived,
        startDate=startDate,
        endDate=endDate,
        keyword=keyword
    )

    logs, total = service.getLogs(filterParams, page, pageSize)
    totalPages = math.ceil(total / pageSize)

    return ApiResponse(
        code=200,
        message="success",
        data=PaginatedResponse(
            items=logs,
            total=total,
            page=page,
            pageSize=pageSize,
            totalPages=totalPages
        )
    )


@router.get("/{logId}", response_model=ApiResponse[AuditLogResponse])
async def getAuditLogDetail(
    logId: int,
    service: AuditService = Depends(getAuditService)
):
    """
    获取单条日志详情
    """
    log = service.getLogById(logId)
    if not log:
        raise HTTPException(status_code=404, detail="日志不存在")
    return ApiResponse(code=200, message="success", data=log)


@router.get("/alerts", response_model=ApiResponse[List[AlertLogResponse]])
async def getAlertLogs(
    limit: int = Query(50, ge=1, le=200, description="返回数量限制"),
    service: AuditService = Depends(getAuditService)
):
    """
    获取告警日志（敏感操作和高级别日志）
    """
    logs = service.getAlertLogs(limit)
    return ApiResponse(code=200, message="success", data=logs)


@router.get("/statistics", response_model=ApiResponse[dict])
async def getLogStatistics(
    service: AuditService = Depends(getAuditService)
):
    """
    获取日志统计信息
    """
    stats = service.getStatistics()
    return ApiResponse(code=200, message="success", data=stats)


@router.get("/meta/operation-types", response_model=ApiResponse[List[str]])
async def getOperationTypes(
    service: AuditService = Depends(getAuditService)
):
    """
    获取所有操作类型
    """
    types = service.getOperationTypes()
    return ApiResponse(code=200, message="success", data=types)


@router.get("/meta/resource-types", response_model=ApiResponse[List[str]])
async def getResourceTypes(
    service: AuditService = Depends(getAuditService)
):
    """
    获取所有资源类型
    """
    types = service.getResourceTypes()
    return ApiResponse(code=200, message="success", data=types)


@router.post("/archive", response_model=ApiResponse[ArchiveSummary])
async def archiveLogs(
    daysOld: int = Query(30, ge=7, le=365, description="归档多少天前的日志"),
    service: AuditService = Depends(getAuditService)
):
    """
    归档指定天数前的日志
    """
    count, beforeDate = service.archiveOldLogs(daysOld)
    return ApiResponse(
        code=200,
        message=f"成功归档 {count} 条日志",
        data=ArchiveSummary(
            archivedCount=count,
            beforeDate=beforeDate
        )
    )


@router.delete("/cleanup", response_model=ApiResponse[dict])
async def cleanupLogs(
    daysOld: int = Query(90, ge=30, le=365, description="删除多少天前已归档的日志"),
    service: AuditService = Depends(getAuditService)
):
    """
    清理已归档且超过指定天数的日志
    """
    count = service.deleteExpiredLogs(daysOld)
    return ApiResponse(
        code=200,
        message=f"成功清理 {count} 条日志",
        data={"deletedCount": count}
    )


# ==================== 定时任务管理 API ====================

@router.get("/scheduler/status", response_model=ApiResponse[dict])
async def getSchedulerStatus(
    currentUser = Depends(get_current_active_user)
):
    """
    获取定时任务调度器状态和任务列表
    """
    status = schedulerService.getStatus()
    return ApiResponse(
        code=200,
        message="success",
        data=status
    )


@router.post("/scheduler/trigger-archive", response_model=ApiResponse[dict])
async def triggerArchiveManually(
    currentUser = Depends(get_current_active_user)
):
    """
    手动触发一次日志归档任务
    """
    result = schedulerService.runArchiveNow()
    return ApiResponse(
        code=200,
        message="日志归档任务已手动触发",
        data=result
    )


@router.post("/scheduler/trigger-cleanup", response_model=ApiResponse[dict])
async def triggerCleanupManually(
    currentUser = Depends(get_current_active_user)
):
    """
    手动触发一次日志清理任务
    """
    result = schedulerService.runCleanupNow()
    return ApiResponse(
        code=200,
        message="日志清理任务已手动触发",
        data=result
    )
