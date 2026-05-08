"""
任务服务 - 业务逻辑层
"""
from sqlalchemy.orm import Session
from app.models import Task
from app.schemas import TaskCreate, TaskResponse
from datetime import datetime
from typing import List


class TaskService:
    """
    任务服务类
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_all_tasks(self) -> List[TaskResponse]:
        """
        获取所有任务
        """
        tasks = self.db.query(Task).all()
        return [TaskResponse.model_validate(task) for task in tasks]
    
    def get_task_by_id(self, task_id: int) -> Task:
        """
        根据 ID 获取任务
        """
        return self.db.query(Task).filter(Task.id == task_id).first()
    
    def create_task(self, task_data: TaskCreate) -> TaskResponse:
        """
        创建新任务
        """
        task = Task(
            name=task_data.name,
            created_at=datetime.now(),
            pending_count=0,
            backlog_hours=0
        )
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return TaskResponse.model_validate(task)
    
    def delete_task(self, task_id: int) -> bool:
        """
        删除任务
        """
        task = self.get_task_by_id(task_id)
        if not task:
            return False
        self.db.delete(task)
        self.db.commit()
        return True
    
    def inspect_task(self, task_id: int) -> bool:
        """
        执行质检（简化版：仅更新状态或返回成功）
        """
        task = self.get_task_by_id(task_id)
        if not task:
            return False
        # 简化处理：减少待质检数，实际业务中可能有更复杂的逻辑
        if task.pending_count > 0:
            task.pending_count -= 1
        self.db.commit()
        return True
