/**
 * 审计日志页面
 * 提供日志查询、筛选、高级搜索和告警展示功能
 */
import { useState, useEffect } from 'react';
import { auditLogApi } from '../services/api';
import type { AuditLog, LogStatistics, AlertLog, AuditLogFilter } from '../types';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [alerts, setAlerts] = useState<AlertLog[]>([]);
  const [statistics, setStatistics] = useState<LogStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [showLogDetail, setShowLogDetail] = useState<AuditLog | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'alerts'>('all');

  const [filter, setFilter] = useState<AuditLogFilter>({
    username: '',
    operationType: '',
    resourceType: '',
    status: '',
    logLevel: '',
    isSensitive: undefined,
    isArchived: undefined,
    keyword: '',
    startDate: '',
    endDate: ''
  });

  const operationTypeOptions = ['create', 'read', 'update', 'delete', 'login', 'logout'];
  const resourceTypeOptions = ['task', 'service', 'rule', 'auth', 'audit_log', 'other'];
  const statusOptions = ['success', 'failed'];
  const logLevelOptions = ['info', 'warning', 'error', 'critical'];

  const loadStatistics = async () => {
    try {
      const stats = await auditLogApi.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('加载统计信息失败:', error);
    }
  };

  const loadLogs = async () => {
    setLoading(true);
    try {
      const result = await auditLogApi.getLogs(page, pageSize, filter);
      setLogs(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error('加载日志失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAlerts = async () => {
    try {
      const result = await auditLogApi.getAlertLogs(50);
      setAlerts(result);
    } catch (error) {
      console.error('加载告警日志失败:', error);
    }
  };

  useEffect(() => {
    loadStatistics();
    loadLogs();
    loadAlerts();
  }, [page]);

  const handleSearch = () => {
    setPage(1);
    loadLogs();
  };

  const handleReset = () => {
    setFilter({
      username: '',
      operationType: '',
      resourceType: '',
      status: '',
      logLevel: '',
      isSensitive: undefined,
      isArchived: undefined,
      keyword: '',
      startDate: '',
      endDate: ''
    });
    setPage(1);
    setTimeout(() => loadLogs(), 100);
  };

  const getOperationTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      create: '创建',
      read: '读取',
      update: '更新',
      delete: '删除',
      login: '登录',
      logout: '登出'
    };
    return labels[type] || type;
  };

  const getResourceTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      task: '任务',
      service: '服务',
      rule: '规则',
      auth: '认证',
      audit_log: '审计日志',
      other: '其他'
    };
    return labels[type] || type;
  };

  const getLogLevelStyle = (level: string) => {
    const styles: Record<string, string> = {
      info: 'bg-blue-100 text-blue-800',
      warning: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800',
      critical: 'bg-red-600 text-white'
    };
    return styles[level] || 'bg-gray-100 text-gray-800';
  };

  const getLogLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      info: '信息',
      warning: '警告',
      error: '错误',
      critical: '严重'
    };
    return labels[level] || level;
  };

  const getStatusStyle = (status: string) => {
    return status === 'success'
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  };

  const getStatusLabel = (status: string) => {
    return status === 'success' ? '成功' : '失败';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const renderPagination = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setPage(i)}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            page === i
              ? 'bg-primary-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-500">
          共 {total} 条记录，第 {page} / {totalPages} 页
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-1 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一页
          </button>
          {pages}
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages || totalPages === 0}
            className="px-3 py-1 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            下一页
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">审计日志</h1>
        <p className="text-gray-500 mt-1">查看和管理系统操作日志，支持审计追踪</p>
      </div>

      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-soft p-4 border border-gray-100">
            <div className="text-2xl font-bold text-gray-900">{statistics.totalLogs}</div>
            <div className="text-sm text-gray-500 mt-1">总日志数</div>
          </div>
          <div className="bg-white rounded-xl shadow-soft p-4 border border-gray-100">
            <div className="text-2xl font-bold text-blue-600">{statistics.todayLogs}</div>
            <div className="text-sm text-gray-500 mt-1">今日操作</div>
          </div>
          <div className="bg-white rounded-xl shadow-soft p-4 border border-gray-100">
            <div className="text-2xl font-bold text-orange-600">{statistics.sensitiveLogs}</div>
            <div className="text-sm text-gray-500 mt-1">敏感操作</div>
          </div>
          <div className="bg-white rounded-xl shadow-soft p-4 border border-gray-100">
            <div className="text-2xl font-bold text-red-600">{statistics.errorLogs}</div>
            <div className="text-sm text-gray-500 mt-1">失败操作</div>
          </div>
          <div className="bg-white rounded-xl shadow-soft p-4 border border-gray-100">
            <div className="text-2xl font-bold text-gray-600">{statistics.archivedLogs}</div>
            <div className="text-sm text-gray-500 mt-1">已归档</div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-soft border border-gray-100">
        <div className="border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'all'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                全部日志
              </button>
              <button
                onClick={() => setActiveTab('alerts')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'alerts'
                    ? 'bg-orange-100 text-orange-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                告警日志
                {alerts.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                    {alerts.length}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showFilters
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                筛选条件
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
                  <input
                    type="text"
                    value={filter.username}
                    onChange={(e) => setFilter({ ...filter, username: e.target.value })}
                    placeholder="输入用户名"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">操作类型</label>
                  <select
                    value={filter.operationType}
                    onChange={(e) => setFilter({ ...filter, operationType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">全部</option>
                    {operationTypeOptions.map((type) => (
                      <option key={type} value={type}>
                        {getOperationTypeLabel(type)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">资源类型</label>
                  <select
                    value={filter.resourceType}
                    onChange={(e) => setFilter({ ...filter, resourceType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">全部</option>
                    {resourceTypeOptions.map((type) => (
                      <option key={type} value={type}>
                        {getResourceTypeLabel(type)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">日志级别</label>
                  <select
                    value={filter.logLevel}
                    onChange={(e) => setFilter({ ...filter, logLevel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">全部</option>
                    {logLevelOptions.map((level) => (
                      <option key={level} value={level}>
                        {getLogLevelLabel(level)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">操作状态</label>
                  <select
                    value={filter.status}
                    onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">全部</option>
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {getStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">敏感操作</label>
                  <select
                    value={filter.isSensitive === undefined ? '' : String(filter.isSensitive)}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFilter({
                        ...filter,
                        isSensitive: value === '' ? undefined : value === 'true'
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">全部</option>
                    <option value="true">是</option>
                    <option value="false">否</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始日期</label>
                  <input
                    type="date"
                    value={filter.startDate}
                    onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束日期</label>
                  <input
                    type="date"
                    value={filter.endDate}
                    onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">关键词搜索</label>
                  <input
                    type="text"
                    value={filter.keyword}
                    onChange={(e) => setFilter({ ...filter, keyword: e.target.value })}
                    placeholder="搜索资源名称、详情或IP地址..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 mt-4">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  重置
                </button>
                <button
                  onClick={handleSearch}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  搜索
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'all' ? (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    时间
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    用户
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作类型
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    资源类型
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    级别
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    状态
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    敏感
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      加载中...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      暂无日志记录
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {log.username || '-'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {getOperationTypeLabel(log.operationType)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {getResourceTypeLabel(log.resourceType)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getLogLevelStyle(log.logLevel)}`}>
                          {getLogLevelLabel(log.logLevel)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(log.status)}`}>
                          {getStatusLabel(log.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {log.isSensitive ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            ⚠️ 敏感
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          onClick={() => setShowLogDetail(log)}
                          className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                        >
                          查看详情
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    时间
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    用户
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作类型
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    资源类型
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    级别
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    详情
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {alerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      暂无告警日志
                    </td>
                  </tr>
                ) : (
                  alerts.map((alert) => (
                    <tr key={alert.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(alert.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {alert.username || '-'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {getOperationTypeLabel(alert.operationType)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {getResourceTypeLabel(alert.resourceType)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getLogLevelStyle(alert.logLevel)}`}>
                          {getLogLevelLabel(alert.logLevel)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-md truncate">
                        {alert.details || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {activeTab === 'all' && logs.length > 0 && renderPagination()}
      </div>

      {showLogDetail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">日志详情</h3>
                <button
                  onClick={() => setShowLogDetail(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">日志ID</label>
                  <p className="text-gray-900">{showLogDetail.id}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">操作时间</label>
                  <p className="text-gray-900">{formatDate(showLogDetail.createdAt)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">用户ID</label>
                  <p className="text-gray-900">{showLogDetail.userId || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">用户名</label>
                  <p className="text-gray-900">{showLogDetail.username || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">操作类型</label>
                  <p className="text-gray-900">{getOperationTypeLabel(showLogDetail.operationType)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">资源类型</label>
                  <p className="text-gray-900">{getResourceTypeLabel(showLogDetail.resourceType)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">资源ID</label>
                  <p className="text-gray-900">{showLogDetail.resourceId || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">资源名称</label>
                  <p className="text-gray-900">{showLogDetail.resourceName || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">日志级别</label>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getLogLevelStyle(showLogDetail.logLevel)}`}>
                    {getLogLevelLabel(showLogDetail.logLevel)}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">操作状态</label>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(showLogDetail.status)}`}>
                    {getStatusLabel(showLogDetail.status)}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">是否敏感</label>
                  <p className="text-gray-900">{showLogDetail.isSensitive ? '是' : '否'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">是否已归档</label>
                  <p className="text-gray-900">{showLogDetail.isArchived ? '是' : '否'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">IP地址</label>
                  <p className="text-gray-900">{showLogDetail.ipAddress || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">用户代理</label>
                  <p className="text-gray-900 text-sm truncate" title={showLogDetail.userAgent}>
                    {showLogDetail.userAgent || '-'}
                  </p>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-500">操作详情</label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg text-sm mt-1 whitespace-pre-wrap break-all">
                    {showLogDetail.details || '-'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setShowLogDetail(null)}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;
