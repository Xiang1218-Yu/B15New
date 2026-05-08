"""
服务服务 - 业务逻辑层
"""
from sqlalchemy.orm import Session
from app.models import Service
from app.schemas import ServiceResponse
from datetime import datetime
from typing import List


class ServiceService:
    """
    服务服务类
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_all_services(self) -> List[ServiceResponse]:
        """
        获取所有服务
        """
        services = self.db.query(Service).all()
        return [ServiceResponse.model_validate(service) for service in services]
    
    def get_service_by_id(self, service_id: int) -> Service:
        """
        根据 ID 获取服务
        """
        return self.db.query(Service).filter(Service.id == service_id).first()
    
    def activate_service(self, service_id: int) -> bool:
        """
        激活服务（状态改为 active）
        """
        service = self.get_service_by_id(service_id)
        if not service:
            return False
        service.status = "active"
        service.updated_at = datetime.now()
        self.db.commit()
        return True
    
    def deactivate_service(self, service_id: int) -> bool:
        """
        停用服务（状态改为 inactive）
        """
        service = self.get_service_by_id(service_id)
        if not service:
            return False
        service.status = "inactive"
        service.updated_at = datetime.now()
        self.db.commit()
        return True
    
    def renew_service(self, service_id: int) -> bool:
        """
        续约服务（状态改为 active）
        """
        service = self.get_service_by_id(service_id)
        if not service:
            return False
        service.status = "active"
        service.updated_at = datetime.now()
        self.db.commit()
        return True
