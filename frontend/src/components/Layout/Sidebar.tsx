/**
 * 左侧导航栏组件
 */
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

const Sidebar = ({ isMobileOpen, onMobileClose }: SidebarProps) => {
  const location = useLocation();
  const currentPath = location.pathname;

  const menuItems = [
    { key: '/cards', label: '卡片列表', icon: '📋' },
    { key: '/statistics', label: '数据统计', icon: '📊' },
    { key: '/audit-logs', label: '审计日志', icon: '📝' },
    { key: '/settings', label: '系统设置', icon: '⚙️' },
  ];

  const handleMenuClick = () => {
    onMobileClose();
  };

  return (
    <>
      {/* PC端固定侧边栏 */}
      <div className={`
        w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 
        shadow-large min-h-screen border-r border-slate-700/50
        fixed left-0 top-0 z-40
        transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo 区域 */}
        <div className="p-6 border-b border-slate-700/50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-medium">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <div className="text-xl font-bold text-white tracking-tight">卡片管理系统</div>
          </div>
        </div>

        {/* 导航菜单 */}
        <nav className="p-4 mt-2">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const isActive = currentPath === item.key || (currentPath === '/' && item.key === '/cards');
              return (
                <li key={item.key}>
                  <Link
                    to={item.key}
                    onClick={handleMenuClick}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${isActive
                        ? 'text-white bg-gradient-to-r from-primary-600 to-primary-500 shadow-medium hover:shadow-hover hover:scale-[1.02]'
                        : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                      }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="ml-3">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
