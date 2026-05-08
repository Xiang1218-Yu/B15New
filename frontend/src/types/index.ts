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

// 审计日志类型
export interface AuditLog {
  id: number;
  userId?: number;
  username?: string;
  operationType: string;
  resourceType: string;
  resourceId?: string;
  resourceName?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  status: string;
  logLevel: 'info' | 'warning' | 'error' | 'critical';
  isSensitive: boolean;
  createdAt: string;
  isArchived: boolean;
  archivedAt?: string;
}

// 告警日志类型
export interface AlertLog {
  id: number;
  username?: string;
  operationType: string;
  resourceType: string;
  resourceName?: string;
  logLevel: 'info' | 'warning' | 'error' | 'critical';
  details?: string;
  createdAt: string;
}

// 日志统计类型
export interface LogStatistics {
  totalLogs: number;
  todayLogs: number;
  sensitiveLogs: number;
  errorLogs: number;
  archivedLogs: number;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 日志筛选条件
export interface AuditLogFilter {
  username?: string;
  operationType?: string;
  resourceType?: string;
  resourceId?: string;
  status?: string;
  logLevel?: string;
  isSensitive?: boolean;
  isArchived?: boolean;
  startDate?: string;
  endDate?: string;
  keyword?: string;
}
