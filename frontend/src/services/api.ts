/**
 * API 请求封装
 */
import axios from 'axios';
import type { ApiResponse, Task, Service, Rule, TaskCreate, AuditLog, AuditLogQuery, AuditLogPageResult, SensitiveAlert } from '../types';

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
  // 高级搜索与筛选审计日志
  queryLogs: async (query: AuditLogQuery): Promise<AuditLogPageResult> => {
    const response = await api.post<ApiResponse<AuditLogPageResult>>('/api/audit-logs/query', query);
    return response.data.data!;
  },

  // 获取敏感操作告警列表
  getSensitiveAlerts: async (): Promise<SensitiveAlert[]> => {
    const response = await api.get<ApiResponse<SensitiveAlert[]>>('/api/audit-logs/alerts');
    return response.data.data || [];
  },

  // 归档指定日期之前的日志
  archiveLogs: async (beforeDate: string): Promise<number> => {
    const response = await api.post<ApiResponse<{ archivedCount: number }>>('/api/audit-logs/archive', { beforeDate });
    return response.data.data?.archivedCount || 0;
  },

  // 清理指定日期之前的已归档日志
  cleanupLogs: async (beforeDate: string): Promise<number> => {
    const response = await api.post<ApiResponse<{ cleanedCount: number }>>('/api/audit-logs/cleanup', { beforeDate });
    return response.data.data?.cleanedCount || 0;
  },

  // 导出审计日志
  exportLogs: async (): Promise<AuditLog[]> => {
    const response = await api.get<ApiResponse<AuditLog[]>>('/api/audit-logs/export');
    return response.data.data || [];
  },
};
