"""
审计日志定时任务 - 自动归档和清理日志
归档任务：每天凌晨 2 点自动归档 30 天前的日志
清理任务：每天凌晨 3 点自动清理 90 天前的已归档日志
"""
from apscheduler.schedulers.background import BackgroundScheduler
from app.database import SessionLocal
from app.services.audit_log_service import AuditLogService
from datetime import datetime, timedelta

# 全局调度器实例
scheduler = BackgroundScheduler()


def autoArchiveLogs():
    """
    定时归档任务：自动归档 30 天前的未归档日志
    """
    db = SessionLocal()
    try:
        service = AuditLogService(db)
        beforeDate = datetime.now() - timedelta(days=30)
        count = service.archiveLogs(beforeDate)
        if count > 0:
            print(f"[定时任务] 自动归档完成，共归档 {count} 条日志")
    except Exception as e:
        print(f"[定时任务] 自动归档失败: {e}")
    finally:
        db.close()


def autoCleanupLogs():
    """
    定时清理任务：自动清理 90 天前的已归档日志
    """
    db = SessionLocal()
    try:
        service = AuditLogService(db)
        beforeDate = datetime.now() - timedelta(days=90)
        count = service.cleanupLogs(beforeDate)
        if count > 0:
            print(f"[定时任务] 自动清理完成，共清理 {count} 条归档日志")
    except Exception as e:
        print(f"[定时任务] 自动清理失败: {e}")
    finally:
        db.close()


def startScheduler():
    """
    启动定时任务调度器
    """
    # 每天凌晨 2 点执行自动归档
    scheduler.add_job(
        autoArchiveLogs,
        "cron",
        hour=2,
        minute=0,
        id="auto_archive_logs",
        replace_existing=True,
    )

    # 每天凌晨 3 点执行自动清理
    scheduler.add_job(
        autoCleanupLogs,
        "cron",
        hour=3,
        minute=0,
        id="auto_cleanup_logs",
        replace_existing=True,
    )

    scheduler.start()
    print("[定时任务] 审计日志定时任务已启动（归档: 每日 02:00 / 清理: 每日 03:00）")


def shutdownScheduler():
    """
    关闭定时任务调度器
    """
    if scheduler.running:
        scheduler.shutdown()
        print("[定时任务] 审计日志定时任务已停止")
