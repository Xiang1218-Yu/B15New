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

// 审计日志类型
export interface AuditLog {
  id: number;
  username: string;
  action: string;
  resourceType: string;
  resourceId?: number | null;
  description: string;
  ipAddress?: string | null;
  isSensitive: boolean;
  alertLevel: string;
  isArchived: boolean;
  archivedAt?: string | null;
  createdAt?: string | null;
}

// 敏感操作告警类型
export interface SensitiveAlert {
  id: number;
  username: string;
  action: string;
  resourceType: string;
  resourceId?: number | null;
  description: string;
  alertLevel: string;
  createdAt?: string | null;
}

// 审计日志查询参数
export interface AuditLogQuery {
  keyword?: string;
  action?: string;
  resourceType?: string;
  username?: string;
  isSensitive?: boolean;
  isArchived?: boolean;
  startTime?: string;
  endTime?: string;
  page: number;
  pageSize: number;
}

// 审计日志分页结果
export interface AuditLogPageResult {
  items: AuditLog[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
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
