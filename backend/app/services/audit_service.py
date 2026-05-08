"""
审计日志服务
负责创建、查询、筛选和归档审计日志
"""
from sqlalchemy.orm import Session
from app.models import AuditLog
from app.schemas import AuditLogCreate, AuditLogFilter
from datetime import datetime, timedelta
from typing import List, Optional, Tuple
from sqlalchemy import and_, or_
import json


class AuditService:
    """
    审计日志服务类
    提供审计日志的增删改查和管理功能
    """

    def __init__(self, db: Session):
        """
        初始化审计服务
        :param db: 数据库会话
        """
        self.db = db

    def createLog(
        self,
        logData: AuditLogCreate
    ) -> AuditLog:
        """
        创建审计日志
        :param logData: 日志数据
        :return: 创建的日志记录
        """
        log = AuditLog(
            userId=logData.userId,
            username=logData.username,
            operationType=logData.operationType,
            resourceType=logData.resourceType,
            resourceId=logData.resourceId,
            resourceName=logData.resourceName,
            details=logData.details,
            ipAddress=logData.ipAddress,
            userAgent=logData.userAgent,
            status=logData.status,
            logLevel=logData.logLevel,
            isSensitive=logData.isSensitive
        )
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log

    def getLogs(
        self,
        filterParams: Optional[AuditLogFilter] = None,
        page: int = 1,
        pageSize: int = 20
    ) -> Tuple[List[AuditLog], int]:
        """
        获取审计日志列表，支持分页和筛选
        :param filterParams: 筛选条件
        :param page: 页码
        :param pageSize: 每页大小
        :return: (日志列表, 总数)
        """
        query = self.db.query(AuditLog)

        if filterParams:
            if filterParams.username:
                query = query.filter(AuditLog.username.ilike(f"%{filterParams.username}%"))
            if filterParams.operationType:
                query = query.filter(AuditLog.operationType == filterParams.operationType)
            if filterParams.resourceType:
                query = query.filter(AuditLog.resourceType == filterParams.resourceType)
            if filterParams.resourceId:
                query = query.filter(AuditLog.resourceId == filterParams.resourceId)
            if filterParams.status:
                query = query.filter(AuditLog.status == filterParams.status)
            if filterParams.logLevel:
                query = query.filter(AuditLog.logLevel == filterParams.logLevel)
            if filterParams.isSensitive is not None:
                query = query.filter(AuditLog.isSensitive == filterParams.isSensitive)
            if filterParams.isArchived is not None:
                query = query.filter(AuditLog.isArchived == filterParams.isArchived)
            if filterParams.startDate:
                query = query.filter(AuditLog.createdAt >= filterParams.startDate)
            if filterParams.endDate:
                query = query.filter(AuditLog.createdAt <= filterParams.endDate)
            if filterParams.keyword:
                keyword = f"%{filterParams.keyword}%"
                query = query.filter(or_(
                    AuditLog.resourceName.ilike(keyword),
                    AuditLog.details.ilike(keyword),
                    AuditLog.ipAddress.ilike(keyword)
                ))

        query = query.order_by(AuditLog.createdAt.desc())

        total = query.count()
        skip = (page - 1) * pageSize
        logs = query.offset(skip).limit(pageSize).all()

        return logs, total

    def getLogById(self, logId: int) -> Optional[AuditLog]:
        """
        根据ID获取日志详情
        :param logId: 日志ID
        :return: 日志记录
        """
        return self.db.query(AuditLog).filter(AuditLog.id == logId).first()

    def getAlertLogs(
        self,
        limit: int = 50
    ) -> List[AuditLog]:
        """
        获取告警日志（敏感操作或高级别日志）
        :param limit: 返回数量限制
        :return: 告警日志列表
        """
        return self.db.query(AuditLog).filter(
            or_(
                AuditLog.isSensitive == True,
                AuditLog.logLevel.in_(["warning", "error", "critical"])
            )
        ).order_by(AuditLog.createdAt.desc()).limit(limit).all()

    def getStatistics(self) -> dict:
        """
        获取日志统计信息
        :return: 统计数据
        """
        totalLogs = self.db.query(AuditLog).count()
        todayLogs = self.db.query(AuditLog).filter(
            AuditLog.createdAt >= datetime.now().replace(hour=0, minute=0, second=0)
        ).count()
        sensitiveLogs = self.db.query(AuditLog).filter(AuditLog.isSensitive == True).count()
        errorLogs = self.db.query(AuditLog).filter(AuditLog.status == "failed").count()
        archivedLogs = self.db.query(AuditLog).filter(AuditLog.isArchived == True).count()

        return {
            "totalLogs": totalLogs,
            "todayLogs": todayLogs,
            "sensitiveLogs": sensitiveLogs,
            "errorLogs": errorLogs,
            "archivedLogs": archivedLogs
        }

    def archiveOldLogs(
        self,
        daysOld: int = 30
    ) -> Tuple[int, datetime]:
        """
        归档指定天数前的日志（单次调用，适合少量数据）
        :param daysOld: 归档多少天前的日志
        :return: (归档数量, 归档截止日期)
        """
        beforeDate = datetime.now() - timedelta(days=daysOld)
        logsToArchive = self.db.query(AuditLog).filter(
            AuditLog.createdAt < beforeDate,
            AuditLog.isArchived == False
        ).all()

        count = 0
        for log in logsToArchive:
            log.isArchived = True
            log.archivedAt = datetime.now()
            count += 1

        self.db.commit()
        return count, beforeDate

    def batchArchiveOldLogs(
        self,
        daysOld: int = 30,
        batchSize: int = 500,
        maxBatches: int = 100,
        startTime: Optional[datetime] = None,
        timeoutSeconds: int = 300
    ) -> Tuple[int, int, bool, datetime]:
        """
        分批归档指定天数前的日志（适合大数据量）
        :param daysOld: 归档多少天前的日志
        :param batchSize: 每批处理数量
        :param maxBatches: 最大批次数量
        :param startTime: 任务开始时间（用于超时判断）
        :param timeoutSeconds: 超时时间（秒）
        :return: (归档总数, 已处理批次数, 是否还有剩余数据, 归档截止日期)
        """
        beforeDate = datetime.now() - timedelta(days=daysOld)
        totalArchived = 0
        batchesProcessed = 0
        hasMoreData = True

        if startTime is None:
            startTime = datetime.now()

        while batchesProcessed < maxBatches:
            elapsed = (datetime.now() - startTime).total_seconds()
            if elapsed >= timeoutSeconds:
                print(f"归档任务超时（{timeoutSeconds}秒），已处理 {batchesProcessed} 批，{totalArchived} 条记录")
                hasMoreData = self._checkArchiveHasMore(beforeDate)
                break

            logsToArchive = self.db.query(AuditLog).filter(
                AuditLog.createdAt < beforeDate,
                AuditLog.isArchived == False
            ).limit(batchSize).all()

            if not logsToArchive:
                hasMoreData = False
                break

            archivedNow = 0
            currentArchivedAt = datetime.now()
            for log in logsToArchive:
                log.isArchived = True
                log.archivedAt = currentArchivedAt
                archivedNow += 1

            self.db.commit()
            totalArchived += archivedNow
            batchesProcessed += 1

            print(f"归档第 {batchesProcessed} 批: 完成 {archivedNow} 条，累计 {totalArchived} 条")

        return totalArchived, batchesProcessed, hasMoreData, beforeDate

    def _checkArchiveHasMore(self, beforeDate: datetime) -> bool:
        """
        检查是否还有需要归档的数据
        """
        exists = self.db.query(AuditLog).filter(
            AuditLog.createdAt < beforeDate,
            AuditLog.isArchived == False
        ).first()
        return exists is not None

    def deleteExpiredLogs(
        self,
        daysOld: int = 90
    ) -> int:
        """
        删除已归档且超过指定天数的日志（单次调用，适合少量数据）
        :param daysOld: 删除多少天前已归档的日志
        :return: 删除数量
        """
        beforeDate = datetime.now() - timedelta(days=daysOld)
        logsToDelete = self.db.query(AuditLog).filter(
            AuditLog.isArchived == True,
            AuditLog.archivedAt < beforeDate
        ).all()

        count = len(logsToDelete)
        for log in logsToDelete:
            self.db.delete(log)

        self.db.commit()
        return count

    def batchDeleteExpiredLogs(
        self,
        daysOld: int = 90,
        batchSize: int = 500,
        maxBatches: int = 100,
        startTime: Optional[datetime] = None,
        timeoutSeconds: int = 300
    ) -> Tuple[int, int, bool]:
        """
        分批删除已归档且超过指定天数的日志（适合大数据量）
        :param daysOld: 删除多少天前已归档的日志
        :param batchSize: 每批处理数量
        :param maxBatches: 最大批次数量
        :param startTime: 任务开始时间（用于超时判断）
        :param timeoutSeconds: 超时时间（秒）
        :return: (删除总数, 已处理批次数, 是否还有剩余数据)
        """
        beforeDate = datetime.now() - timedelta(days=daysOld)
        totalDeleted = 0
        batchesProcessed = 0
        hasMoreData = True

        if startTime is None:
            startTime = datetime.now()

        while batchesProcessed < maxBatches:
            elapsed = (datetime.now() - startTime).total_seconds()
            if elapsed >= timeoutSeconds:
                print(f"清理任务超时（{timeoutSeconds}秒），已处理 {batchesProcessed} 批，{totalDeleted} 条记录")
                hasMoreData = self._checkCleanupHasMore(beforeDate)
                break

            logsToDelete = self.db.query(AuditLog).filter(
                AuditLog.isArchived == True,
                AuditLog.archivedAt < beforeDate
            ).limit(batchSize).all()

            if not logsToDelete:
                hasMoreData = False
                break

            logIdsToDelete = [log.id for log in logsToDelete]
            deletedCount = self.db.query(AuditLog).filter(
                AuditLog.id.in_(logIdsToDelete)
            ).delete(synchronize_session=False)

            self.db.commit()
            totalDeleted += deletedCount
            batchesProcessed += 1

            print(f"清理第 {batchesProcessed} 批: 完成 {deletedCount} 条，累计 {totalDeleted} 条")

        return totalDeleted, batchesProcessed, hasMoreData

    def _checkCleanupHasMore(self, beforeDate: datetime) -> bool:
        """
        检查是否还有需要清理的数据
        """
        exists = self.db.query(AuditLog).filter(
            AuditLog.isArchived == True,
            AuditLog.archivedAt < beforeDate
        ).first()
        return exists is not None

    def getOperationTypes(self) -> List[str]:
        """
        获取所有操作类型
        :return: 操作类型列表
        """
        results = self.db.query(AuditLog.operationType).distinct().all()
        return [r[0] for r in results]

    def getResourceTypes(self) -> List[str]:
        """
        获取所有资源类型
        :return: 资源类型列表
        """
        results = self.db.query(AuditLog.resourceType).distinct().all()
        return [r[0] for r in results]
