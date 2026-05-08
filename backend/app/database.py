"""
数据库配置和初始化模块
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from datetime import datetime

# SQLite 数据库路径
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./data/database.db"
)

# 确保 data 目录存在
db_path = DATABASE_URL.replace("sqlite:///", "")
if db_path.startswith("./"):
    db_path = os.path.join(os.path.dirname(__file__), "..", db_path[2:])
db_dir = os.path.dirname(db_path)
if db_dir:
    os.makedirs(db_dir, exist_ok=True)

# 创建数据库引擎
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # SQLite 需要这个参数
)

# 创建会话工厂
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 声明基类
Base = declarative_base()


def get_db():
    """
    获取数据库会话
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    初始化数据库，创建所有表
    """
    from app.models import Task, Service, Rule, User, AuditLog
    Base.metadata.create_all(bind=engine)


def init_test_data():
    """
    初始化测试数据
    """
    from app.models import Task, Service, Rule, User, AuditLog
    from app.auth import get_password_hash
    from datetime import datetime, timedelta
    
    db = SessionLocal()
    try:
        # 1. 检查并初始化基础数据（Task, Service, Rule）
        if db.query(Task).count() == 0:
            # 插入任务测试数据
            tasks = [
                Task(
                    name="内容质检任务-001",
                    created_at=datetime.now() - timedelta(days=2),
                    pending_count=15,
                    backlog_hours=2
                ),
                Task(
                    name="内容质检任务-002",
                    created_at=datetime.now() - timedelta(days=1),
                    pending_count=8,
                    backlog_hours=1
                ),
                Task(
                    name="内容质检任务-003",
                    created_at=datetime.now() - timedelta(hours=3),
                    pending_count=3,
                    backlog_hours=0
                ),
            ]
            db.add_all(tasks)
            
            # 插入服务测试数据
            services = [
                Service(
                    name="数据同步服务",
                    description="提供实时数据同步功能",
                    icon="🔄",
                    status="active"
                ),
                Service(
                    name="消息推送服务",
                    description="支持多种消息推送渠道",
                    icon="📬",
                    status="active"
                ),
                Service(
                    name="日志分析服务",
                    description="实时分析和监控系统日志",
                    icon="📊",
                    status="expired"
                ),
                Service(
                    name="备份服务",
                    description="自动数据备份和恢复",
                    icon="💾",
                    status="inactive"
                ),
            ]
            db.add_all(services)
            
            # 插入规则测试数据
            rules = [
                Rule(
                    name="自动审核规则",
                    description="自动审核用户提交的内容",
                    enabled=True
                ),
                Rule(
                    name="敏感词过滤规则",
                    description="过滤敏感词汇和不当内容",
                    enabled=True
                ),
                Rule(
                    name="频率限制规则",
                    description="限制用户操作频率，防止恶意行为",
                    enabled=False
                ),
                Rule(
                    name="内容标记规则",
                    description="自动标记可疑内容",
                    enabled=True
                ),
            ]
            db.add_all(rules)
            
            db.commit()
            print("基础数据（任务/服务/规则）初始化成功")
        else:
            print("基础数据已存在，跳过初始化")
        
        # 2. 独立检查并初始化管理员账号
        if not db.query(User).filter(User.username == "admin").first():
            admin_user = User(
                username="admin",
                hashed_password=get_password_hash("password123"),
                is_active=True,
                role="admin"
            )
            db.add(admin_user)
            db.commit()
            print("管理员账号初始化成功: admin / password123 (角色: admin)")
        else:
            print("管理员账号已存在，跳过初始化")
            
    except Exception as e:
        db.rollback()
        print(f"初始化测试数据失败: {e}")
    finally:
        db.close()
