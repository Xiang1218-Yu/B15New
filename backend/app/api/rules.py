"""
规则相关 API 路由
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import RuleResponse, ApiResponse
from app.services.rule_service import RuleService
from app.services.audit_decorator import auditLog
from typing import List
from app.auth import get_current_active_user

router = APIRouter(prefix="/api/rules", tags=["rules"])


def get_rule_service(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
) -> RuleService:
    """
    获取规则服务实例
    """
    return RuleService(db)


@router.get("", response_model=ApiResponse[List[RuleResponse]])
@auditLog(action="read", resourceType="rule", descriptionTemplate="用户 {username} 查看了规则列表")
async def get_rules(
    request: Request,
    service: RuleService = Depends(get_rule_service),
):
    """
    获取规则列表
    """
    rules = service.get_all_rules()
    return ApiResponse(code=200, message="success", data=rules)


@router.put("/{rule_id}/toggle", response_model=ApiResponse[dict])
@auditLog(action="update", resourceType="rule", descriptionTemplate="用户 {username} 切换了规则 {resourceId} 的状态")
async def toggle_rule(
    rule_id: int,
    request: Request,
    service: RuleService = Depends(get_rule_service),
    current_user = Depends(get_current_active_user),
):
    """
    切换规则状态
    """
    success = service.toggle_rule(rule_id)
    if not success:
        raise HTTPException(status_code=404, detail="规则不存在")
    return ApiResponse(code=200, message="规则状态切换成功", data={})
