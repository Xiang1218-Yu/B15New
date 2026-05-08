/**
 * 规则卡片组件
 */
import { Rule } from '../../types';

interface RuleCardProps {
  rule: Rule;
  onToggle: (id: number) => void;
}

const RuleCard = ({ rule, onToggle }: RuleCardProps) => {
  return (
    <div className="bg-white rounded-xl shadow-soft hover:shadow-hover transition-all duration-300 p-6 border border-gray-100/50 hover:border-primary-200 hover:-translate-y-1 group">
      {/* 规则名称和状态 */}
      <div className="flex items-start justify-between mb-5">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors flex-1 pr-2">{rule.name}</h3>
        <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full shrink-0 ${
          rule.enabled 
            ? 'bg-success-100 text-success-700 border border-success-200' 
            : 'bg-gray-100 text-gray-700 border border-gray-200'
        }`}>
          {rule.enabled ? '已启用' : '已禁用'}
        </span>
      </div>
      
      {/* 规则描述 */}
      {rule.description && (
        <p className="text-sm text-gray-600 mb-5 leading-relaxed line-clamp-2">{rule.description}</p>
      )}
      
      {/* Switch 开关 */}
      <div className="mt-5 pt-4 border-t border-gray-100">
        <label className="flex items-center justify-between cursor-pointer group/switch">
          <span className="text-sm font-semibold text-gray-700">启用规则</span>
          <div className="relative inline-block w-12 h-6">
            <input
              type="checkbox"
              checked={rule.enabled}
              onChange={() => onToggle(rule.id)}
              className="sr-only"
            />
            <div
              className={`block w-12 h-6 rounded-full transition-all duration-300 shadow-inner ${
                rule.enabled 
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600' 
                  : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-lg transform transition-all duration-300 ${
                  rule.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </div>
          </div>
        </label>
      </div>
    </div>
  );
};

export default RuleCard;
