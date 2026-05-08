"""
定时任务服务
负责自动执行日志归档和清理任务，支持大数据量分批处理和超时控制
"""
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from app.database import SessionLocal
from app.services.audit_service import AuditService
from datetime import datetime
from threading import Lock
import os
from typing import Optional, Dict, Any


class SchedulerService:
    """
    定时任务服务类
    管理和执行周期性的日志维护任务
    特点：
    1. 任务锁：确保归档和清理任务串行执行，不会并发
    2. 分批处理：大数据量分批处理，防止数据库阻塞
    3. 超时控制：每个任务有最大执行时间限制
    4. 状态跟踪：记录任务执行状态和进度
    """

    def __init__(self):
        """
        初始化定时任务服务
        """
        self.scheduler = BackgroundScheduler(
            timezone='Asia/Shanghai',
            job_defaults={'max_instances': 1}
        )
        self.isRunning = False

        self.taskLock = Lock()
        self.currentTask: Optional[str] = None
        self.taskStartTime: Optional[datetime] = None

        self.archiveDaysOld = int(os.getenv('AUDIT_LOG_ARCHIVE_DAYS', '30'))
        self.cleanupDaysOld = int(os.getenv('AUDIT_LOG_CLEANUP_DAYS', '90'))

        self.archiveCronHour = int(os.getenv('AUDIT_LOG_ARCHIVE_HOUR', '2'))
        self.cleanupCronHour = int(os.getenv('AUDIT_LOG_CLEANUP_HOUR', '3'))

        self.batchSize = int(os.getenv('AUDIT_LOG_BATCH_SIZE', '500'))
        self.maxBatches = int(os.getenv('AUDIT_LOG_MAX_BATCHES', '100'))
        self.taskTimeoutSeconds = int(os.getenv('AUDIT_LOG_TASK_TIMEOUT', '300'))

        self.lastTaskResult: Dict[str, Any] = {
            'archive': None,
            'cleanup': None
        }

    def _tryAcquireLock(self, taskName: str) -> bool:
        """
        尝试获取任务锁
        :param taskName: 任务名称
        :return: 是否成功获取锁
        """
        if self.taskLock.acquire(blocking=False):
            self.currentTask = taskName
            self.taskStartTime = datetime.now()
            return True
        return False

    def _releaseLock(self) -> None:
        """
        释放任务锁
        """
        self.currentTask = None
        self.taskStartTime = None
        if self.taskLock.locked():
            self.taskLock.release()

    def _checkTimeout(self) -> bool:
        """
        检查当前任务是否超时
        :return: 是否已超时
        """
        if self.taskStartTime is None:
            return False
        elapsed = (datetime.now() - self.taskStartTime).total_seconds()
        return elapsed >= self.taskTimeoutSeconds

    def _formatDuration(self, startTime: datetime, endTime: datetime) -> str:
        """
        格式化持续时间
        """
        duration = (endTime - startTime).total_seconds()
        if duration < 60:
            return f"{duration:.2f} 秒"
        elif duration < 3600:
            return f"{duration / 60:.2f} 分钟"
        else:
            return f"{duration / 3600:.2f} 小时"

    def executeArchiveTask(self) -> None:
        """
        执行日志归档任务
        大数据量分批处理，支持超时控制
        """
        taskName = 'archive'
        startTime = datetime.now()

        print(f"\n{'=' * 70}")
        print(f"[{startTime}] 开始执行日志归档任务")
        print(f"{'=' * 70}")

        if not self._tryAcquireLock(taskName):
            if self.currentTask:
                print(f"任务被跳过：[{self.currentTask}] 正在执行中")
            else:
                print("任务被跳过：无法获取任务锁")
            print(f"{'=' * 70}\n")
            return

        try:
            print(f"归档配置：")
            print(f"  - 归档阈值：{self.archiveDaysOld} 天前的日志")
            print(f"  - 每批大小：{self.batchSize} 条")
            print(f"  - 最大批次：{self.maxBatches} 批")
            print(f"  - 超时时间：{self.taskTimeoutSeconds} 秒")
            print(f"-" * 70)

            db = SessionLocal()
            auditService = AuditService(db)

            totalArchived, batchesProcessed, hasMoreData, beforeDate = auditService.batchArchiveOldLogs(
                daysOld=self.archiveDaysOld,
                batchSize=self.batchSize,
                maxBatches=self.maxBatches,
                startTime=startTime,
                timeoutSeconds=self.taskTimeoutSeconds
            )

            db.close()

            endTime = datetime.now()
            durationStr = self._formatDuration(startTime, endTime)

            print(f"-" * 70)
            print(f"归档任务结果：")
            print(f"  - 归档总数：{totalArchived} 条")
            print(f"  - 处理批次：{batchesProcessed} 批")
            print(f"  - 归档截止：{beforeDate.strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"  - 剩余数据：{'有' if hasMoreData else '无'}")
            print(f"  - 执行耗时：{durationStr}")

            self.lastTaskResult['archive'] = {
                'task': taskName,
                'success': True,
                'totalArchived': totalArchived,
                'batchesProcessed': batchesProcessed,
                'hasMoreData': hasMoreData,
                'beforeDate': beforeDate.strftime('%Y-%m-%d %H:%M:%S'),
                'startTime': startTime.strftime('%Y-%m-%d %H:%M:%S'),
                'endTime': endTime.strftime('%Y-%m-%d %H:%M:%S'),
                'durationSeconds': (endTime - startTime).total_seconds(),
                'timedOut': self._checkTimeout()
            }

            if hasMoreData:
                print(f"  ⚠️  提示：仍有数据未处理，下次任务将继续")

            print(f"{'=' * 70}")
            print(f"[{endTime}] 日志归档任务完成")
            print(f"{'=' * 70}\n")

        except Exception as e:
            endTime = datetime.now()
            print(f"⚠️  归档任务执行失败: {str(e)}")
            import traceback
            traceback.print_exc()

            self.lastTaskResult['archive'] = {
                'task': taskName,
                'success': False,
                'error': str(e),
                'startTime': startTime.strftime('%Y-%m-%d %H:%M:%S'),
                'endTime': endTime.strftime('%Y-%m-%d %H:%M:%S')
            }

            print(f"{'=' * 70}")
            print(f"[{endTime}] 日志归档任务失败")
            print(f"{'=' * 70}\n")

        finally:
            self._releaseLock()

    def executeCleanupTask(self) -> None:
        """
        执行日志清理任务
        大数据量分批处理，支持超时控制
        """
        taskName = 'cleanup'
        startTime = datetime.now()

        print(f"\n{'=' * 70}")
        print(f"[{startTime}] 开始执行日志清理任务")
        print(f"{'=' * 70}")

        if not self._tryAcquireLock(taskName):
            if self.currentTask:
                print(f"任务被跳过：[{self.currentTask}] 正在执行中")
            else:
                print("任务被跳过：无法获取任务锁")
            print(f"{'=' * 70}\n")
            return

        try:
            print(f"清理配置：")
            print(f"  - 清理阈值：已归档 {self.cleanupDaysOld} 天的日志")
            print(f"  - 每批大小：{self.batchSize} 条")
            print(f"  - 最大批次：{self.maxBatches} 批")
            print(f"  - 超时时间：{self.taskTimeoutSeconds} 秒")
            print(f"-" * 70)

            db = SessionLocal()
            auditService = AuditService(db)

            totalDeleted, batchesProcessed, hasMoreData = auditService.batchDeleteExpiredLogs(
                daysOld=self.cleanupDaysOld,
                batchSize=self.batchSize,
                maxBatches=self.maxBatches,
                startTime=startTime,
                timeoutSeconds=self.taskTimeoutSeconds
            )

            db.close()

            endTime = datetime.now()
            durationStr = self._formatDuration(startTime, endTime)

            print(f"-" * 70)
            print(f"清理任务结果：")
            print(f"  - 删除总数：{totalDeleted} 条")
            print(f"  - 处理批次：{batchesProcessed} 批")
            print(f"  - 剩余数据：{'有' if hasMoreData else '无'}")
            print(f"  - 执行耗时：{durationStr}")

            self.lastTaskResult['cleanup'] = {
                'task': taskName,
                'success': True,
                'totalDeleted': totalDeleted,
                'batchesProcessed': batchesProcessed,
                'hasMoreData': hasMoreData,
                'startTime': startTime.strftime('%Y-%m-%d %H:%M:%S'),
                'endTime': endTime.strftime('%Y-%m-%d %H:%M:%S'),
                'durationSeconds': (endTime - startTime).total_seconds(),
                'timedOut': self._checkTimeout()
            }

            if hasMoreData:
                print(f"  ⚠️  提示：仍有数据未处理，下次任务将继续")

            print(f"{'=' * 70}")
            print(f"[{endTime}] 日志清理任务完成")
            print(f"{'=' * 70}\n")

        except Exception as e:
            endTime = datetime.now()
            print(f"⚠️  清理任务执行失败: {str(e)}")
            import traceback
            traceback.print_exc()

            self.lastTaskResult['cleanup'] = {
                'task': taskName,
                'success': False,
                'error': str(e),
                'startTime': startTime.strftime('%Y-%m-%d %H:%M:%S'),
                'endTime': endTime.strftime('%Y-%m-%d %H:%M:%S')
            }

            print(f"{'=' * 70}")
            print(f"[{endTime}] 日志清理任务失败")
            print(f"{'=' * 70}\n")

        finally:
            self._releaseLock()

    def start(self) -> None:
        """
        启动定时任务调度器
        """
        if self.isRunning:
            print("定时任务调度器已在运行")
            return

        print("\n" + "=" * 70)
        print("正在启动审计日志定时任务调度器...")
        print("-" * 70)
        print("任务配置：")
        print(f"  1. 日志归档任务")
        print(f"     - 保留最近 {self.archiveDaysOld} 天的活跃日志")
        print(f"     - 执行时间：每天 {self.archiveCronHour:02d}:00")
        print(f"  2. 日志清理任务")
        print(f"     - 清理 {self.cleanupDaysOld} 天前已归档的日志")
        print(f"     - 执行时间：每天 {self.cleanupCronHour:02d}:30")
        print("-" * 70)
        print("性能配置：")
        print(f"  - 每批处理大小：{self.batchSize} 条")
        print(f"  - 单次最大批次：{self.maxBatches} 批")
        print(f"  - 任务超时时间：{self.taskTimeoutSeconds} 秒")
        print(f"  - 归档和清理任务串行执行（任务锁保护）")
        print("=" * 70)

        self.scheduler.add_job(
            func=self.executeArchiveTask,
            trigger=CronTrigger(hour=self.archiveCronHour, minute=0),
            id='audit_log_archive',
            name='审计日志归档任务',
            replace_existing=True
        )

        self.scheduler.add_job(
            func=self.executeCleanupTask,
            trigger=CronTrigger(hour=self.cleanupCronHour, minute=30),
            id='audit_log_cleanup',
            name='审计日志清理任务',
            replace_existing=True
        )

        self.scheduler.start()
        self.isRunning = True
        print("定时任务调度器已启动，等待任务执行...\n")

    def stop(self) -> None:
        """
        停止定时任务调度器
        """
        if self.isRunning and self.scheduler.running:
            print("正在停止定时任务调度器...")
            self.scheduler.shutdown(wait=False)
            self.isRunning = False
            print("定时任务调度器已停止")

    def getRunningJobs(self) -> list:
        """
        获取当前运行的任务列表
        :return: 任务信息列表
        """
        jobs = []
        for job in self.scheduler.get_jobs():
            jobs.append({
                'id': job.id,
                'name': job.name,
                'nextRunTime': job.next_run_time.strftime('%Y-%m-%d %H:%M:%S') if job.next_run_time else None
            })
        return jobs

    def getStatus(self) -> dict:
        """
        获取调度器完整状态
        :return: 状态信息
        """
        return {
            'isRunning': self.isRunning,
            'currentTask': self.currentTask,
            'taskStartTime': self.taskStartTime.strftime('%Y-%m-%d %H:%M:%S') if self.taskStartTime else None,
            'hasTaskLock': self.taskLock.locked(),
            'jobs': self.getRunningJobs(),
            'config': {
                'archiveDaysOld': self.archiveDaysOld,
                'cleanupDaysOld': self.cleanupDaysOld,
                'archiveCronHour': self.archiveCronHour,
                'cleanupCronHour': self.cleanupCronHour,
                'batchSize': self.batchSize,
                'maxBatches': self.maxBatches,
                'taskTimeoutSeconds': self.taskTimeoutSeconds
            },
            'lastResults': self.lastTaskResult
        }

    def runArchiveNow(self) -> dict:
        """
        立即执行一次归档任务（手动触发）
        :return: 执行结果
        """
        print("\n" + "=" * 70)
        print("手动触发日志归档任务")
        print("=" * 70)
        self.executeArchiveTask()
        return {'task': 'archive', 'status': 'executed', 'result': self.lastTaskResult['archive']}

    def runCleanupNow(self) -> dict:
        """
        立即执行一次清理任务（手动触发）
        :return: 执行结果
        """
        print("\n" + "=" * 70)
        print("手动触发日志清理任务")
        print("=" * 70)
        self.executeCleanupTask()
        return {'task': 'cleanup', 'status': 'executed', 'result': self.lastTaskResult['cleanup']}


schedulerService = SchedulerService()
