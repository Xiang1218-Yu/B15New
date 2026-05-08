/**
 * API 请求封装
 */
import axios from 'axios';
import type { 
  ApiResponse, 
  Task, 
  Service, 
  Rule, 
  TaskCreate,
  AuditLog,
  AlertLog,
  LogStatistics,
  PaginatedResponse,
  AuditLogFilter
} from '../types';

// 创建 Axios 实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器，添加 Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// 响应拦截器，处理 401
api.interceptors.response.use((response) => {
  return response;
}, (error) => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  return Promise.reject(error);
});

// 任务相关 API
export const taskApi = {
  // 获取任务列表
  getTasks: async (): Promise<Task[]> => {
    const response = await api.get<ApiResponse<Task[]>>('/api/tasks');
    return response.data.data || [];
  },

  // 创建任务
  createTask: async (name: string): Promise<Task> => {
    const response = await api.post<ApiResponse<Task>>('/api/tasks', { name });
    return response.data.data!;
  },

  // 删除任务
  deleteTask: async (id: number): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/api/tasks/${id}`);
  },

  // 执行质检
  inspectTask: async (id: number): Promise<void> => {
    await api.post<ApiResponse<void>>(`/api/tasks/${id}/inspect`);
  },
};

// 服务相关 API
export const serviceApi = {
  // 获取服务列表
  getServices: async (): Promise<Service[]> => {
    const response = await api.get<ApiResponse<Service[]>>('/api/services');
    return response.data.data || [];
  },

  // 开通服务
  activateService: async (id: number): Promise<void> => {
    await api.post<ApiResponse<void>>(`/api/services/${id}/activate`);
  },

  // 取消开通
  deactivateService: async (id: number): Promise<void> => {
    await api.post<ApiResponse<void>>(`/api/services/${id}/deactivate`);
  },

  // 续约服务
  renewService: async (id: number): Promise<void> => {
    await api.post<ApiResponse<void>>(`/api/services/${id}/renew`);
  },
};

// 规则相关 API
export const ruleApi = {
  // 获取规则列表
  getRules: async (): Promise<Rule[]> => {
    const response = await api.get<ApiResponse<Rule[]>>('/api/rules');
    return response.data.data || [];
  },

  // 切换规则状态
  toggleRule: async (id: number): Promise<void> => {
    await api.put<ApiResponse<void>>(`/api/rules/${id}/toggle`);
  },
};

// 审计日志相关 API
export const auditLogApi = {
  // 获取审计日志列表
  getLogs: async (
    page: number = 1,
    pageSize: number = 20,
    filter: AuditLogFilter = {}
  ): Promise<PaginatedResponse<AuditLog>> => {
    const params: Record<string, any> = {
      page,
      pageSize,
      ...filter
    };

    Object.keys(params).forEach(key => {
      if (params[key] === undefined || params[key] === null || params[key] === '') {
        delete params[key];
      }
    });

    const response = await api.get<ApiResponse<PaginatedResponse<AuditLog>>>('/api/audit-logs', { params });
    return response.data.data!;
  },

  // 获取单条日志详情
  getLogById: async (id: number): Promise<AuditLog> => {
    const response = await api.get<ApiResponse<AuditLog>>(`/api/audit-logs/${id}`);
    return response.data.data!;
  },

  // 获取告警日志
  getAlertLogs: async (limit: number = 50): Promise<AlertLog[]> => {
    const response = await api.get<ApiResponse<AlertLog[]>>('/api/audit-logs/alerts', {
      params: { limit }
    });
    return response.data.data || [];
  },

  // 获取日志统计
  getStatistics: async (): Promise<LogStatistics> => {
    const response = await api.get<ApiResponse<LogStatistics>>('/api/audit-logs/statistics');
    return response.data.data!;
  },

  // 获取操作类型列表
  getOperationTypes: async (): Promise<string[]> => {
    const response = await api.get<ApiResponse<string[]>>('/api/audit-logs/meta/operation-types');
    return response.data.data || [];
  },

  // 获取资源类型列表
  getResourceTypes: async (): Promise<string[]> => {
    const response = await api.get<ApiResponse<string[]>>('/api/audit-logs/meta/resource-types');
    return response.data.data || [];
  },

  // 归档日志
  archiveLogs: async (daysOld: number = 30): Promise<void> => {
    await api.post('/api/audit-logs/archive', null, {
      params: { daysOld }
    });
  },

  // 清理日志
  cleanupLogs: async (daysOld: number = 90): Promise<void> => {
    await api.delete('/api/audit-logs/cleanup', {
      params: { daysOld }
    });
  },

  // 获取定时任务状态
  getSchedulerStatus: async (): Promise<any> => {
    const response = await api.get<ApiResponse<any>>('/api/audit-logs/scheduler/status');
    return response.data.data;
  },

  // 手动触发归档任务
  triggerArchive: async (): Promise<void> => {
    await api.post('/api/audit-logs/scheduler/trigger-archive');
  },

  // 手动触发清理任务
  triggerCleanup: async (): Promise<void> => {
    await api.post('/api/audit-logs/scheduler/trigger-cleanup');
  },
};
