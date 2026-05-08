/**
 * 任务卡片组件
 */
import { Task } from '../../types';

interface TaskCardProps {
  task: Task;
  onDelete: (id: number) => void;
  onInspect: (id: number) => void;
}

const TaskCard = ({ task, onDelete, onInspect }: TaskCardProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-soft hover:shadow-hover transition-all duration-300 p-6 border border-gray-100/50 hover:border-primary-200 hover:-translate-y-1 group">
      {/* 任务名称 */}
      <div className="mb-5">
        <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">{task.name}</h3>
        <div className="w-12 h-1 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"></div>
      </div>
      
      {/* 任务信息 */}
      <div className="space-y-3 mb-5">
        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <span className="text-xs text-gray-500 font-medium">创建时间</span>
          <span className="text-sm text-gray-900 font-semibold">{formatDate(task.created_at)}</span>
        </div>
        <div className="flex items-center justify-between py-2 px-3 bg-primary-50 rounded-lg">
          <span className="text-xs text-primary-600 font-medium">待质检数</span>
          <span className="text-sm text-primary-700 font-bold">{task.pending_count}</span>
        </div>
        <div className="flex items-center justify-between py-2 px-3 bg-warning-50 rounded-lg">
          <span className="text-xs text-warning-600 font-medium">积压时长</span>
          <span className="text-sm text-warning-700 font-bold">{task.backlog_hours} 小时</span>
        </div>
      </div>
      
      {/* 操作按钮 */}
      <div className="flex space-x-2 mt-5 pt-4 border-t border-gray-100">
        <button
          onClick={() => onDelete(task.id)}
          className="flex-1 px-4 py-2.5 text-sm font-semibold text-danger-600 border border-danger-200 bg-danger-50 rounded-lg hover:bg-danger-600 hover:text-white hover:border-danger-600 transition-all duration-200 hover:scale-105"
        >
          删除
        </button>
        <button
          onClick={() => onInspect(task.id)}
          className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all duration-200 shadow-medium hover:shadow-hover hover:scale-105"
        >
          质检
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
