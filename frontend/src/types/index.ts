/**
 * TypeScript 类型定义
 */

// 任务类型
export interface Task {
  id: number;
  name: string;
  created_at: string;
  pending_count: number;
  backlog_hours: number;
  created_at_timestamp?: string;
}

// 服务类型
export interface Service {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  status: 'active' | 'inactive' | 'expired';
  created_at?: string;
  updated_at?: string;
}

// 规则类型
export interface Rule {
  id: number;
  name: string;
  description?: string;
  enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

// API 响应类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 创建任务请求
export interface TaskCreate {
  name: string;
}
