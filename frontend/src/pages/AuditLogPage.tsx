/**
 * 审计日志页面 - 提供日志查询、筛选、归档管理及敏感操作告警功能
 */
import { useState, useEffect, useCallback } from 'react';
import { AuditLog, AuditLogQuery, SensitiveAlert } from '../types';
import { auditLogApi } from '../services/api';
import { useToast } from '../components/ToastContainer';
import { useConfirm } from '../components/ConfirmDialog';
import Loading from '../components/Loading';

// 操作类型选项
const ACTION_OPTIONS = [
  { value: '', label: '全部操作' },
  { value: 'create', label: '创建' },
  { value: 'read', label: '查看' },
  { value: 'update', label: '更新' },
  { value: 'delete', label: '删除' },
  { value: 'deactivate', label: '停用' },
];

// 资源类型选项
const RESOURCE_TYPE_OPTIONS = [
  { value: '', label: '全部资源' },
  { value: 'task', label: '任务' },
  { value: 'service', label: '服务' },
  { value: 'rule', label: '规则' },
];

const AuditLogPage = () => {
  const toast = useToast();
  const { showConfirm } = useConfirm();

  // 日志列表与分页
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  // 敏感操作告警
  const [alerts, setAlerts] = useState<SensitiveAlert[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);

  // 筛选条件
  const [keyword, setKeyword] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('');
  const [usernameFilter, setUsernameFilter] = useState('');
  const [isSensitiveFilter, setIsSensitiveFilter] = useState<boolean | undefined>(undefined);
  const [isArchivedFilter, setIsArchivedFilter] = useState<boolean | undefined>(false);
  const [startTimeFilter, setStartTimeFilter] = useState('');
  const [endTimeFilter, setEndTimeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // 加载日志数据
  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const query: AuditLogQuery = {
        keyword: keyword || undefined,
        action: actionFilter || undefined,
        resourceType: resourceTypeFilter || undefined,
        username: usernameFilter || undefined,
        isSensitive: isSensitiveFilter,
        isArchived: isArchivedFilter,
        startTime: startTimeFilter ? new Date(startTimeFilter).toISOString() : undefined,
        endTime: endTimeFilter ? new Date(endTimeFilter).toISOString() : undefined,
        page: currentPage,
        pageSize,
      };
      const result = await auditLogApi.queryLogs(query);
      setLogs(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error('加载审计日志失败:', error);
      toast.showError('加载审计日志失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [keyword, actionFilter, resourceTypeFilter, usernameFilter, isSensitiveFilter, isArchivedFilter, startTimeFilter, endTimeFilter, currentPage, toast]);

  // 加载敏感告警
  const loadAlerts = useCallback(async () => {
    try {
      const data = await auditLogApi.getSensitiveAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('加载敏感告警失败:', error);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  // 搜索
  const handleSearch = () => {
    setCurrentPage(1);
    loadLogs();
  };

  // 重置筛选条件
  const handleReset = () => {
    setKeyword('');
    setActionFilter('');
    setResourceTypeFilter('');
    setUsernameFilter('');
    setIsSensitiveFilter(undefined);
    setIsArchivedFilter(false);
    setStartTimeFilter('');
    setEndTimeFilter('');
    setCurrentPage(1);
  };

  // 归档日志
  const handleArchive = () => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() - 30);

    showConfirm({
      title: '归档日志',
      message: `确认归档 ${defaultDate.toISOString().split('T')[0]} 之前的日志？归档后日志将标记为已归档状态。`,
      onConfirm: async () => {
        try {
          const count = await auditLogApi.archiveLogs(defaultDate.toISOString());
          toast.showSuccess(`成功归档 ${count} 条日志`);
          loadLogs();
        } catch (error) {
          console.error('归档日志失败:', error);
          toast.showError('归档日志失败，请稍后重试');
        }
      }
    });
  };

  // 清理已归档日志
  const handleCleanup = () => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() - 90);

    showConfirm({
      title: '清理归档日志',
      message: `确认清理 ${defaultDate.toISOString().split('T')[0]} 之前的已归档日志？此操作不可恢复！`,
      onConfirm: async () => {
        try {
          const count = await auditLogApi.cleanupLogs(defaultDate.toISOString());
          toast.showSuccess(`成功清理 ${count} 条归档日志`);
          loadLogs();
        } catch (error) {
          console.error('清理日志失败:', error);
          toast.showError('清理日志失败，请稍后重试');
        }
      }
    });
  };

  // 导出日志
  const handleExport = async () => {
    try {
      const data = await auditLogApi.exportLogs();
      // 生成 CSV 并下载
      const headers = ['ID', '用户', '操作', '资源类型', '资源ID', '描述', 'IP地址', '敏感操作', '告警级别', '归档状态', '操作时间'];
      const rows = data.map(log => [
        log.id,
        log.username,
        log.action,
        log.resourceType,
        log.resourceId || '',
        `"${log.description}"`,
        log.ipAddress || '',
        log.isSensitive ? '是' : '否',
        log.alertLevel,
        log.isArchived ? '是' : '否',
        log.createdAt || '',
      ]);
      const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.showSuccess('日志导出成功');
    } catch (error) {
      console.error('导出日志失败:', error);
      toast.showError('导出日志失败，请稍后重试');
    }
  };

  // 操作类型显示映射
  const getActionLabel = (action: string) => {
    const map: Record<string, { label: string; color: string }> = {
      create: { label: '创建', color: 'bg-green-100 text-green-700' },
      read: { label: '查看', color: 'bg-blue-100 text-blue-700' },
      update: { label: '更新', color: 'bg-yellow-100 text-yellow-700' },
      delete: { label: '删除', color: 'bg-red-100 text-red-700' },
      deactivate: { label: '停用', color: 'bg-orange-100 text-orange-700' },
    };
    return map[action] || { label: action, color: 'bg-gray-100 text-gray-700' };
  };

  // 告警级别显示映射
  const getAlertLevelStyle = (level: string) => {
    const map: Record<string, string> = {
      high: 'bg-red-500 text-white',
      medium: 'bg-orange-500 text-white',
      low: 'bg-yellow-500 text-white',
      none: 'bg-gray-100 text-gray-600',
    };
    return map[level] || map.none;
  };

  // 格式化时间
  const formatTime = (timeStr?: string | null) => {
    if (!timeStr) return '-';
    return new Date(timeStr).toLocaleString('zh-CN');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen">
      {/* 页面标题 */}
      <div className="mb-6 lg:mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2 tracking-tight">审计日志</h1>
          <p className="text-gray-500 text-xs sm:text-sm">记录所有用户操作行为，支持审计追踪</p>
        </div>
        <div className="flex gap-2">
          {/* 敏感告警按钮 */}
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="relative px-4 py-2.5 text-sm font-semibold rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            ⚠️ 告警
            {alerts.length > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {alerts.length > 99 ? '99+' : alerts.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 敏感操作告警面板 */}
      {showAlerts && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <h3 className="text-lg font-bold text-red-700 mb-3">⚠️ 敏感操作告警</h3>
          {alerts.length === 0 ? (
            <p className="text-red-500 text-sm">暂无敏感操作告警</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center gap-3 bg-white rounded-lg p-3 border border-red-100">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getAlertLevelStyle(alert.alertLevel)}`}>
                    {alert.alertLevel === 'high' ? '高危' : alert.alertLevel === 'medium' ? '中危' : '低危'}
                  </span>
                  <span className="text-sm text-gray-700 flex-1">{alert.description}</span>
                  <span className="text-xs text-gray-400">{formatTime(alert.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 筛选区域 */}
      <div className="mb-6 bg-white rounded-xl p-4 shadow-soft border border-gray-200/50">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 关键词搜索 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">关键词搜索</label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索描述或用户名"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          {/* 操作类型筛选 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">操作类型</label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* 资源类型筛选 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">资源类型</label>
            <select
              value={resourceTypeFilter}
              onChange={(e) => setResourceTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              {RESOURCE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* 用户名筛选 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">操作用户</label>
            <input
              type="text"
              value={usernameFilter}
              onChange={(e) => setUsernameFilter(e.target.value)}
              placeholder="输入用户名"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>

          {/* 敏感操作筛选 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">敏感操作</label>
            <select
              value={isSensitiveFilter === undefined ? '' : isSensitiveFilter ? 'true' : 'false'}
              onChange={(e) => {
                const val = e.target.value;
                setIsSensitiveFilter(val === '' ? undefined : val === 'true');
              }}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              <option value="">全部</option>
              <option value="true">仅敏感操作</option>
              <option value="false">仅非敏感</option>
            </select>
          </div>

          {/* 归档状态筛选 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">归档状态</label>
            <select
              value={isArchivedFilter === undefined ? '' : isArchivedFilter ? 'true' : 'false'}
              onChange={(e) => {
                const val = e.target.value;
                setIsArchivedFilter(val === '' ? undefined : val === 'true');
              }}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              <option value="">全部</option>
              <option value="false">未归档</option>
              <option value="true">已归档</option>
            </select>
          </div>

          {/* 开始时间 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">开始时间</label>
            <input
              type="datetime-local"
              value={startTimeFilter}
              onChange={(e) => setStartTimeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>

          {/* 结束时间 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">结束时间</label>
            <input
              type="datetime-local"
              value={endTimeFilter}
              onChange={(e) => setEndTimeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={handleSearch}
            className="px-4 py-2 text-sm font-semibold bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg shadow-medium hover:shadow-hover transition-all"
          >
            🔍 搜索
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            重置
          </button>
          <div className="flex-1" />
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm font-semibold text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
          >
            📥 导出
          </button>
          <button
            onClick={handleArchive}
            className="px-4 py-2 text-sm font-semibold text-yellow-600 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
          >
            📦 归档
          </button>
          <button
            onClick={handleCleanup}
            className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
          >
            🗑️ 清理
          </button>
        </div>
      </div>

      {/* 日志统计信息 */}
      <div className="mb-4 flex items-center gap-4 text-sm text-gray-500">
        <span>共 <strong className="text-gray-900">{total}</strong> 条记录</span>
        <span>第 <strong className="text-gray-900">{currentPage}</strong> / {totalPages} 页</span>
      </div>

      {/* 日志列表 */}
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-soft border border-gray-200/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">ID</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">用户</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">操作</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">资源类型</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">描述</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">IP 地址</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">告警</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">状态</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">时间</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                        暂无审计日志记录
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => {
                      const actionInfo = getActionLabel(log.action);
                      return (
                        <tr key={log.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${log.isSensitive ? 'bg-red-50/30' : ''}`}>
                          <td className="px-4 py-3 text-gray-500 font-mono">{log.id}</td>
                          <td className="px-4 py-3">
                            <span className="font-medium text-gray-900">{log.username}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${actionInfo.color}`}>
                              {actionInfo.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">{log.resourceType}</td>
                          <td className="px-4 py-3 text-gray-700 max-w-xs truncate" title={log.description}>
                            {log.description}
                          </td>
                          <td className="px-4 py-3 text-gray-500 font-mono text-xs">{log.ipAddress || '-'}</td>
                          <td className="px-4 py-3">
                            {log.isSensitive ? (
                              <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getAlertLevelStyle(log.alertLevel)}`}>
                                {log.alertLevel === 'high' ? '高危' : log.alertLevel === 'medium' ? '中危' : '低危'}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {log.isArchived ? (
                              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-500">已归档</span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-600">活跃</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{formatTime(log.createdAt)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 分页控制 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                上一页
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 text-sm font-medium rounded-lg transition-colors ${
                      currentPage === pageNum
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-medium'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AuditLogPage;
