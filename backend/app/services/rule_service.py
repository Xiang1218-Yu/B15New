"""
规则服务 - 业务逻辑层
"""
from sqlalchemy.orm import Session
from app.models import Rule
from app.schemas import RuleResponse
from datetime import datetime
from typing import List


class RuleService:
    """
    规则服务类
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_all_rules(self) -> List[RuleResponse]:
        """
        获取所有规则
        """
        rules = self.db.query(Rule).all()
        return [RuleResponse.model_validate(rule) for rule in rules]
    
    def get_rule_by_id(self, rule_id: int) -> Rule:
        """
        根据 ID 获取规则
        """
        return self.db.query(Rule).filter(Rule.id == rule_id).first()
    
    def toggle_rule(self, rule_id: int) -> bool:
        """
        切换规则启用状态
        """
        rule = self.get_rule_by_id(rule_id)
        if not rule:
            return False
        rule.enabled = not rule.enabled
        rule.updated_at = datetime.now()
        self.db.commit()
        return True
