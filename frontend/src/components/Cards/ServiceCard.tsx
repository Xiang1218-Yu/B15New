/**
 * 服务卡片组件
 */
import { Service } from '../../types';

interface ServiceCardProps {
  service: Service;
  onActivate: (id: number) => void;
  onDeactivate: (id: number) => void;
  onRenew: (id: number) => void;
}

const ServiceCard = ({ service, onActivate, onDeactivate, onRenew }: ServiceCardProps) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return { label: '已开通' };
      case 'expired':
        return { label: '已过期' };
      case 'inactive':
        return { label: '未开通' };
      default:
        return { label: '未知' };
    }
  };

  const statusConfig = getStatusConfig(service.status);

  const getActionButton = () => {
    if (service.status === 'active') {
      return (
        <button
          onClick={() => onDeactivate(service.id)}
          className="w-full px-4 py-2.5 text-sm font-semibold text-gray-700 border border-gray-200 bg-gray-50 rounded-lg hover:bg-danger-50 hover:text-danger-600 hover:border-danger-200 transition-all duration-200 hover:scale-105"
        >
          取消开通
        </button>
      );
    } else if (service.status === 'expired') {
      return (
        <button
          onClick={() => onRenew(service.id)}
          className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-warning-500 to-warning-600 rounded-lg hover:from-warning-600 hover:to-warning-700 transition-all duration-200 shadow-medium hover:shadow-hover hover:scale-105"
        >
          续约服务
        </button>
      );
    } else {
      return (
        <button
          onClick={() => onActivate(service.id)}
          className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all duration-200 shadow-medium hover:shadow-hover hover:scale-105"
        >
          开通服务
        </button>
      );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-soft hover:shadow-hover transition-all duration-300 p-6 border border-gray-100/50 hover:border-primary-200 hover:-translate-y-1 group">
      {/* 服务图标和名称 */}
      <div className="flex items-start mb-5">
        <div className="text-4xl mr-4 p-3 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
          {service.icon || '📦'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors truncate">{service.name}</h3>
          <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${
            service.status === 'active' 
              ? 'bg-success-100 text-success-700 border border-success-200' 
              : service.status === 'expired'
              ? 'bg-warning-100 text-warning-700 border border-warning-200'
              : 'bg-gray-100 text-gray-700 border border-gray-200'
          }`}>
            {statusConfig.label}
          </span>
        </div>
      </div>
      
      {/* 服务描述 */}
      {service.description && (
        <p className="text-sm text-gray-600 mb-5 leading-relaxed line-clamp-2">{service.description}</p>
      )}
      
      {/* 操作按钮 */}
      <div className="mt-5 pt-4 border-t border-gray-100">
        {getActionButton()}
      </div>
    </div>
  );
};

export default ServiceCard;
