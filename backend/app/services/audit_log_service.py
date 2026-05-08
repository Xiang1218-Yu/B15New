"""
审计日志服务 - 业务逻辑层
提供日志的记录、查询、筛选、归档、清理以及敏感操作告警功能
"""
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from app.models import AuditLog
from app.schemas import (
    AuditLogResponse,
    AuditLogQuery,
    AuditLogPageResult,
    SensitiveAlertResponse,
)
from datetime import datetime
from typing import List, Optional
import math


# 敏感操作定义：删除类操作为高级别敏感，更新类为中级别敏感
SENSITIVE_ACTIONS = {
    "delete": "high",
    "update": "medium",
    "deactivate": "medium",
}


def escapeLikePattern(rawInput: str) -> str:
    """
    转义 LIKE 查询中的特殊字符（% 和 _），
    防止用户输入被当作通配符导致非预期匹配
    """
    return rawInput.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


class AuditLogService:
    """
    审计日志服务类
    """

    def __init__(self, db: Session):
        self.db = db

    def createLog(
        self,
        username: str,
        action: str,
        resourceType: str,
        description: str,
        resourceId: Optional[int] = None,
        ipAddress: Optional[str] = None,
    ) -> AuditLogResponse:
        """
        创建审计日志记录
        自动判断是否为敏感操作并标记告警级别
        """
        # 判断是否为敏感操作及告警级别
        isSensitive = False
        alertLevel = "none"
        if action in SENSITIVE_ACTIONS:
            isSensitive = True
            alertLevel = SENSITIVE_ACTIONS[action]

        log = AuditLog(
            username=username,
            action=action,
            resourceType=resourceType,
            resourceId=resourceId,
            description=description,
            ipAddress=ipAddress,
            isSensitive=isSensitive,
            alertLevel=alertLevel,
            isArchived=False,
        )
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)

        # 敏感操作打印告警日志
        if isSensitive:
            print(
                f"[AUDIT ALERT] 敏感操作告警 | 级别: {alertLevel} | "
                f"用户: {username} | 操作: {action} | 资源: {resourceType}/{resourceId} | "
                f"描述: {description}"
            )

        return AuditLogResponse.model_validate(log)

    def queryLogs(self, query: AuditLogQuery) -> AuditLogPageResult:
        """
        高级搜索与筛选审计日志，支持关键词、操作类型、资源类型、
        用户名、敏感标记、归档状态、时间范围等条件筛选，并分页返回
        所有 LIKE 查询均经过转义防止通配符注入
        """
        filters = []

        # 关键词搜索：匹配描述或用户名（转义特殊字符）
        if query.keyword:
            escapedKeyword = escapeLikePattern(query.keyword)
            keywordPattern = f"%{escapedKeyword}%"
            filters.append(
                or_(
                    AuditLog.description.like(keywordPattern, escape="\\"),
                    AuditLog.username.like(keywordPattern, escape="\\"),
                )
            )

        # 操作类型筛选
        if query.action:
            filters.append(AuditLog.action == query.action)

        # 资源类型筛选
        if query.resourceType:
            filters.append(AuditLog.resourceType == query.resourceType)

        # 用户名筛选（转义特殊字符）
        if query.username:
            escapedUsername = escapeLikePattern(query.username)
            filters.append(AuditLog.username.like(f"%{escapedUsername}%", escape="\\"))

        # 敏感操作筛选
        if query.isSensitive is not None:
            filters.append(AuditLog.isSensitive == query.isSensitive)

        # 归档状态筛选
        if query.isArchived is not None:
            filters.append(AuditLog.isArchived == query.isArchived)

        # 时间范围筛选
        if query.startTime:
            filters.append(AuditLog.createdAt >= query.startTime)
        if query.endTime:
            filters.append(AuditLog.createdAt <= query.endTime)

        # 构建查询
        baseQuery = self.db.query(AuditLog)
        if filters:
            baseQuery = baseQuery.filter(and_(*filters))

        # 统计总数
        total = baseQuery.count()

        # 按时间倒序排列并分页
        totalPages = math.ceil(total / query.pageSize) if query.pageSize > 0 else 0
        offset = (query.page - 1) * query.pageSize
        items = (
            baseQuery.order_by(AuditLog.createdAt.desc())
            .offset(offset)
            .limit(query.pageSize)
            .all()
        )

        return AuditLogPageResult(
            items=[AuditLogResponse.model_validate(item) for item in items],
            total=total,
            page=query.page,
            pageSize=query.pageSize,
            totalPages=totalPages,
        )

    def archiveLogs(self, beforeDate: datetime) -> int:
        """
        归档指定日期之前的未归档日志
        返回归档的日志条数
        """
        # 查询符合条件的未归档日志
        logsToArchive = (
            self.db.query(AuditLog)
            .filter(
                and_(
                    AuditLog.isArchived == False,
                    AuditLog.createdAt < beforeDate,
                )
            )
            .all()
        )

        count = len(logsToArchive)
        for log in logsToArchive:
            log.isArchived = True
            log.archivedAt = datetime.now()

        self.db.commit()
        return count

    def cleanupLogs(self, beforeDate: datetime) -> int:
        """
        清理指定日期之前的已归档日志
        返回清理的日志条数
        """
        deletedCount = (
            self.db.query(AuditLog)
            .filter(
                and_(
                    AuditLog.isArchived == True,
                    AuditLog.archivedAt < beforeDate,
                )
            )
            .delete()
        )
        self.db.commit()
        return deletedCount

    def getSensitiveAlerts(self) -> List[SensitiveAlertResponse]:
        """
        获取所有敏感操作告警列表
        """
        alerts = (
            self.db.query(AuditLog)
            .filter(AuditLog.isSensitive == True)
            .order_by(AuditLog.createdAt.desc())
            .all()
        )
        return [SensitiveAlertResponse.model_validate(alert) for alert in alerts]
