/**
 * 卡片列表页主页面
 */
import { useState, useEffect, useMemo } from 'react';
import { Task, Service, Rule } from '../types';
import { taskApi, serviceApi, ruleApi } from '../services/api';
import TaskCard from '../components/Cards/TaskCard';
import ServiceCard from '../components/Cards/ServiceCard';
import RuleCard from '../components/Cards/RuleCard';
import CreateCard from '../components/Cards/CreateCard';
import Loading from '../components/Loading';
import { useToast } from '../components/ToastContainer';
import { useConfirm } from '../components/ConfirmDialog';
import { usePrompt } from '../components/PromptDialog';
import InspectionModal from '../components/InspectionModal';

type TabType = 'all' | 'tasks' | 'services' | 'rules';

import { useSearchParams } from 'react-router-dom';

const CardListPage = () => {
  const [searchParams] = useSearchParams();
  const searchKeyword = searchParams.get('q') || '';
  const toast = useToast();
  const { showConfirm } = useConfirm();
  const { showPrompt } = usePrompt();

  // 状态管理
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);

  const [loading, setLoading] = useState(true);

  // 质检弹窗状态
  const [inspectionModalOpen, setInspectionModalOpen] = useState(false);
  const [inspectingTaskId, setInspectingTaskId] = useState<number | null>(null);

  // 获取数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tasksData, servicesData, rulesData] = await Promise.all([
        taskApi.getTasks(),
        serviceApi.getServices(),
        ruleApi.getRules(),
      ]);
      setTasks(tasksData);
      setServices(servicesData);
      setRules(rulesData);
    } catch (error) {
      console.error('加载数据失败:', error);
      toast.showError('加载数据失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 创建任务
  const handleCreateTask = async () => {
    showPrompt({
      message: '请输入任务名称：',
      placeholder: '任务名称',
      onConfirm: async (name) => {
        if (!name || !name.trim()) return;
        try {
          await taskApi.createTask(name.trim());
          toast.showSuccess('任务创建成功！');
          loadData();
        } catch (error) {
          console.error('创建任务失败:', error);
          toast.showError('创建任务失败，请稍后重试');
        }
      }
    });
  };

  // 删除任务
  const handleDeleteTask = async (id: number) => {
    showConfirm({
      title: '确认删除',
      message: '确定要删除这个任务吗？',
      onConfirm: async () => {
        try {
          await taskApi.deleteTask(id);
          toast.showSuccess('任务删除成功！');
          loadData();
        } catch (error) {
          console.error('删除任务失败:', error);
          toast.showError('删除任务失败，请稍后重试');
        }
      }
    });
  };

  // 执行质检
  const handleInspectTask = (id: number) => {
    setInspectingTaskId(id);
    setInspectionModalOpen(true);
  };

  const handleInspectionSuccess = () => {
    toast.showSuccess('质检任务执行完成！');
    loadData();
  };

  // 服务操作
  const handleActivateService = async (id: number) => {
    try {
      await serviceApi.activateService(id);
      toast.showSuccess('服务开通成功！');
      loadData();
    } catch (error) {
      console.error('开通服务失败:', error);
      toast.showError('开通服务失败，请稍后重试');
    }
  };

  const handleDeactivateService = async (id: number) => {
    try {
      await serviceApi.deactivateService(id);
      toast.showSuccess('服务取消开通成功！');
      loadData();
    } catch (error) {
      console.error('取消开通失败:', error);
      toast.showError('取消开通失败，请稍后重试');
    }
  };

  const handleRenewService = async (id: number) => {
    try {
      await serviceApi.renewService(id);
      toast.showSuccess('服务续约成功！');
      loadData();
    } catch (error) {
      console.error('续约服务失败:', error);
      toast.showError('续约服务失败，请稍后重试');
    }
  };

  // 切换规则状态
  const handleToggleRule = async (id: number) => {
    try {
      await ruleApi.toggleRule(id);
      loadData();
    } catch (error) {
      console.error('切换规则状态失败:', error);
      toast.showError('切换规则状态失败，请稍后重试');
    }
  };

  // 搜索过滤函数
  const filterByKeyword = (items: (Task | Service | Rule)[], keyword: string) => {
    if (!keyword.trim()) return items;

    const lowerKeyword = keyword.toLowerCase().trim();
    return items.filter((item) => {
      // 任务：搜索名称
      if ('name' in item && 'pending_count' in item) {
        return (item as Task).name.toLowerCase().includes(lowerKeyword);
      }
      // 服务：搜索名称和描述
      if ('name' in item && 'status' in item && !('enabled' in item)) {
        const service = item as Service;
        const nameMatch = service.name.toLowerCase().includes(lowerKeyword);
        const descMatch = service.description?.toLowerCase().includes(lowerKeyword) || false;
        return nameMatch || descMatch;
      }
      // 规则：搜索名称和描述
      if ('name' in item && 'enabled' in item) {
        const rule = item as Rule;
        const nameMatch = rule.name.toLowerCase().includes(lowerKeyword);
        const descMatch = rule.description?.toLowerCase().includes(lowerKeyword) || false;
        return nameMatch || descMatch;
      }
      return false;
    });
  };

  // 根据搜索关键词过滤数据
  const filteredTasks = useMemo(() => filterByKeyword(tasks, searchKeyword) as Task[], [tasks, searchKeyword]);
  const filteredServices = useMemo(() => filterByKeyword(services, searchKeyword) as Service[], [services, searchKeyword]);
  const filteredRules = useMemo(() => filterByKeyword(rules, searchKeyword) as Rule[], [rules, searchKeyword]);

  // 标签页数据筛选
  const shouldShowTasks = activeTab === 'all' || activeTab === 'tasks';
  const shouldShowServices = activeTab === 'all' || activeTab === 'services';
  const shouldShowRules = activeTab === 'all' || activeTab === 'rules';

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen">
      {/* 页面标题 */}
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2 tracking-tight">卡片列表</h1>
        <p className="text-gray-500 text-xs sm:text-sm">管理和查看所有卡片信息</p>
      </div>

      {/* 分类标签页 */}
      <div className="flex space-x-1 mb-6 lg:mb-8 bg-white rounded-xl p-1.5 shadow-soft border border-gray-200/50 inline-flex overflow-x-auto">
        {[
          { key: 'all' as TabType, label: '全部' },
          { key: 'tasks' as TabType, label: '内容质检' },
          { key: 'services' as TabType, label: '服务开通' },
          { key: 'rules' as TabType, label: '规则预置' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${activeTab === tab.key
              ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-medium'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 内容分组 */}
      <div className="space-y-10">
        {/* 内容质检分组 */}
        {shouldShowTasks && (
          <div>
            <div className="flex items-center mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full mr-3"></div>
              <h2 className="text-xl font-bold text-gray-900">内容质检</h2>
              <span className="ml-3 px-2.5 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full">
                {filteredTasks.length}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={handleDeleteTask}
                  onInspect={handleInspectTask}
                />
              ))}
              <CreateCard onClick={handleCreateTask} />
            </div>
          </div>
        )}

        {/* 服务开通分组 */}
        {shouldShowServices && (
          <div>
            <div className="flex items-center mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-success-500 to-success-600 rounded-full mr-3"></div>
              <h2 className="text-xl font-bold text-gray-900">服务开通</h2>
              <span className="ml-3 px-2.5 py-0.5 bg-success-50 text-success-600 text-xs font-semibold rounded-full">
                {filteredServices.length}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onActivate={handleActivateService}
                  onDeactivate={handleDeactivateService}
                  onRenew={handleRenewService}
                />
              ))}
            </div>
          </div>
        )}

        {/* 规则预置分组 */}
        {shouldShowRules && (
          <div>
            <div className="flex items-center mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-warning-500 to-warning-600 rounded-full mr-3"></div>
              <h2 className="text-xl font-bold text-gray-900">规则预置</h2>
              <span className="ml-3 px-2.5 py-0.5 bg-warning-50 text-warning-600 text-xs font-semibold rounded-full">
                {filteredRules.length}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredRules.map((rule) => (
                <RuleCard
                  key={rule.id}
                  rule={rule}
                  onToggle={handleToggleRule}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <InspectionModal
        taskId={inspectingTaskId}
        isOpen={inspectionModalOpen}
        onClose={() => setInspectionModalOpen(false)}
        onSuccess={handleInspectionSuccess}
      />
    </div>
  );
};

export default CardListPage;
