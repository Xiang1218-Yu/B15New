# 卡片列表页后台管理系统

## 🛠️ 技术栈

- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Backend**: Python FastAPI + SQLAlchemy
- **Database**: SQLite
- **Containerization**: Docker + Docker Compose

## 🚀 快速启动 (Docker)

1. 确保 Docker Desktop 已运行。

2. 在根目录执行：
   ```bash
   docker compose up --build
   ```

3. 访问前端: http://localhost:3000

4. 访问后端 API 文档: http://localhost:8000/docs

## 🧪 测试账号
- 用户名: admin
- 密码: password123

## 🗃️ 功能介绍

本项目是一个后台管理系统，核心功能为卡片列表页，用于管理三种类型的业务对象：

### 1. 内容质检模块
- 展示和管理内容质检任务队列
- 支持创建、查看、删除和质检操作
- 显示任务名称、创建时间、待质检数、积压时长等核心指标

### 2. 服务开通模块
- 展示系统各项服务的状态
- 支持开通、取消开通、续约服务等操作
- 清晰标识服务当前状态（已开通、已过期、未开通）

### 3. 规则预置模块
- 集中管理系统的各项配置规则
- 支持快速启用或禁用规则
- 实时保存设置变更

## 📋 页面特性

- **三栏式布局**：左侧导航栏、顶部页头、主内容区
- **分类标签页**：全部、内容质检、服务开通、规则预置
- **响应式设计**：桌面4列、平板2列、手机1列
- **现代化 UI**：Tailwind CSS 样式，卡片式设计，悬停效果
- **交互反馈**：加载动画、操作提示、悬停效果

## 🔧 开发说明

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

### 后端开发

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 📝 API 接口

- **任务接口**: `/api/tasks`
  - GET `/api/tasks` - 获取任务列表
  - POST `/api/tasks` - 创建任务
  - DELETE `/api/tasks/{id}` - 删除任务
  - POST `/api/tasks/{id}/inspect` - 执行质检

- **服务接口**: `/api/services`
  - GET `/api/services` - 获取服务列表
  - POST `/api/services/{id}/activate` - 开通服务
  - POST `/api/services/{id}/deactivate` - 取消开通
  - POST `/api/services/{id}/renew` - 续约服务

- **规则接口**: `/api/rules`
  - GET `/api/rules` - 获取规则列表
  - PUT `/api/rules/{id}/toggle` - 切换规则状态

详细的 API 文档可以在 http://localhost:8000/docs 查看。

## 📁 项目结构

```
CardAdmin/
├── README.md
├── docker-compose.yml
├── frontend/              # 前端代码
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── pages/         # 页面
│   │   ├── services/      # API 服务
│   │   └── types/         # 类型定义
│   └── Dockerfile
└── backend/               # 后端代码
    ├── app/
    │   ├── api/           # API 路由
    │   ├── services/      # 业务逻辑
    │   └── models.py      # 数据模型
    └── Dockerfile
```

## 🗄️ 数据持久化

系统使用 SQLite 数据库，数据文件存储在 `backend/data/database.db`，通过 Docker Volume 挂载实现数据持久化。

## 📄 许可证

MIT License

---

**作者**: jiajing(jiajing@163.com)  
**版本**: v1.0.0
