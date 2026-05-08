"""
FastAPI 应用入口
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db, init_test_data
from app.api import tasks, services, rules, audit_logs
from app.middleware import AuditLogMiddleware
from app.services.scheduler_service import schedulerService

# 创建 FastAPI 应用实例
app = FastAPI(
    title="卡片列表页后台管理系统 API",
    description="卡片列表页后台管理系统 API 文档",
    version="1.0.0"
)

# 配置 CORS（允许前端跨域请求）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应该指定具体的前端地址
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 添加审计日志中间件
app.add_middleware(AuditLogMiddleware)

# 注册路由
app.include_router(tasks.router)
app.include_router(services.router)
app.include_router(rules.router)
from app.api import auth
app.include_router(auth.router, tags=["认证"])
app.include_router(audit_logs.router, tags=["审计日志"])


@app.on_event("startup")
async def startup_event():
    """
    应用启动时的初始化操作
    """
    # 初始化数据库表
    init_db()
    # 初始化测试数据
    init_test_data()
    print("数据库初始化完成")

    # 启动定时任务调度器
    schedulerService.start()


@app.on_event("shutdown")
async def shutdown_event():
    """
    应用关闭时的清理操作
    """
    print("正在停止定时任务调度器...")
    schedulerService.stop()
    print("定时任务调度器已停止")


@app.get("/")
async def root():
    """
    根路径
    """
    return {
        "message": "卡片列表页后台管理系统 API",
        "docs": "/docs",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
