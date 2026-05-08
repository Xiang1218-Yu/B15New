"""
任务相关 API 路由
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import TaskCreate, TaskResponse, ApiResponse
from app.services.task_service import TaskService
from app.services.audit_decorator import auditLog
from typing import List
from app.auth import get_current_active_user

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def get_task_service(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
) -> TaskService:
    """
    获取任务服务实例
    """
    return TaskService(db)


@router.get("", response_model=ApiResponse[List[TaskResponse]])
@auditLog(action="read", resourceType="task", descriptionTemplate="用户 {username} 查看了任务列表")
async def get_tasks(
    request: Request,
    service: TaskService = Depends(get_task_service),
):
    """
    获取任务列表
    """
    tasks = service.get_all_tasks()
    return ApiResponse(code=200, message="success", data=tasks)


@router.post("", response_model=ApiResponse[TaskResponse])
@auditLog(action="create", resourceType="task", descriptionTemplate="用户 {username} 创建了新任务")
async def create_task(
    task_data: TaskCreate,
    request: Request,
    service: TaskService = Depends(get_task_service),
    current_user = Depends(get_current_active_user),
):
    """
    创建任务
    """
    task = service.create_task(task_data)
    return ApiResponse(code=200, message="任务创建成功", data=task)


@router.delete("/{task_id}", response_model=ApiResponse[dict])
@auditLog(action="delete", resourceType="task", descriptionTemplate="用户 {username} 删除了任务 {resourceId}")
async def delete_task(
    task_id: int,
    request: Request,
    service: TaskService = Depends(get_task_service),
    current_user = Depends(get_current_active_user),
):
    """
    删除任务
    """
    success = service.delete_task(task_id)
    if not success:
        raise HTTPException(status_code=404, detail="任务不存在")
    return ApiResponse(code=200, message="任务删除成功", data={})


@router.post("/{task_id}/inspect", response_model=ApiResponse[dict])
@auditLog(action="update", resourceType="task", descriptionTemplate="用户 {username} 对任务 {resourceId} 执行了质检")
async def inspect_task(
    task_id: int,
    request: Request,
    service: TaskService = Depends(get_task_service),
    current_user = Depends(get_current_active_user),
):
    """
    执行质检
    """
    success = service.inspect_task(task_id)
    if not success:
        raise HTTPException(status_code=404, detail="任务不存在")
    return ApiResponse(code=200, message="质检执行成功", data={})
