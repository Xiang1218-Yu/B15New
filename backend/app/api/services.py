"""
服务相关 API 路由
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import ServiceResponse, ApiResponse
from app.services.service_service import ServiceService
from app.services.audit_decorator import auditLog
from typing import List
from app.auth import get_current_active_user

router = APIRouter(prefix="/api/services", tags=["services"])


def get_service_service(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
) -> ServiceService:
    """
    获取服务服务实例
    """
    return ServiceService(db)


@router.get("", response_model=ApiResponse[List[ServiceResponse]])
@auditLog(action="read", resourceType="service", descriptionTemplate="用户 {username} 查看了服务列表")
async def get_services(
    request: Request,
    service: ServiceService = Depends(get_service_service),
):
    """
    获取服务列表
    """
    services = service.get_all_services()
    return ApiResponse(code=200, message="success", data=services)


@router.post("/{service_id}/activate", response_model=ApiResponse[dict])
@auditLog(action="update", resourceType="service", descriptionTemplate="用户 {username} 开通了服务 {resourceId}")
async def activate_service(
    service_id: int,
    request: Request,
    service: ServiceService = Depends(get_service_service),
    current_user = Depends(get_current_active_user),
):
    """
    开通服务
    """
    success = service.activate_service(service_id)
    if not success:
        raise HTTPException(status_code=404, detail="服务不存在")
    return ApiResponse(code=200, message="服务开通成功", data={})


@router.post("/{service_id}/deactivate", response_model=ApiResponse[dict])
@auditLog(action="deactivate", resourceType="service", descriptionTemplate="用户 {username} 取消开通了服务 {resourceId}")
async def deactivate_service(
    service_id: int,
    request: Request,
    service: ServiceService = Depends(get_service_service),
    current_user = Depends(get_current_active_user),
):
    """
    取消开通
    """
    success = service.deactivate_service(service_id)
    if not success:
        raise HTTPException(status_code=404, detail="服务不存在")
    return ApiResponse(code=200, message="服务取消开通成功", data={})


@router.post("/{service_id}/renew", response_model=ApiResponse[dict])
@auditLog(action="update", resourceType="service", descriptionTemplate="用户 {username} 续约了服务 {resourceId}")
async def renew_service(
    service_id: int,
    request: Request,
    service: ServiceService = Depends(get_service_service),
    current_user = Depends(get_current_active_user),
):
    """
    续约服务
    """
    success = service.renew_service(service_id)
    if not success:
        raise HTTPException(status_code=404, detail="服务不存在")
    return ApiResponse(code=200, message="服务续约成功", data={})
