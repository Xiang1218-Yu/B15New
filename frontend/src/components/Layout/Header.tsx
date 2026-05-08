/**
 * 顶部页头组件
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth';
import { useToast } from '../ToastContainer';

interface HeaderProps {
  searchKeyword: string;
  onSearchChange: (keyword: string) => void;
  onMenuClick: () => void;
}

const Header = ({ searchKeyword, onSearchChange, onMenuClick }: HeaderProps) => {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const toast = useToast();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const handleNotifications = () => {
    toast.showInfo('暂无新消息');
  };

  return (
    <>
      <header className="bg-white/80 backdrop-blur-lg shadow-soft border-b border-gray-200/50 h-16 fixed top-0 lg:left-64 left-0 right-0 z-10">
        <div className="flex items-center justify-between px-4 lg:px-8 h-full">
          {/* 左侧：汉堡菜单(移动端) + 面包屑 */}
          <div className="flex items-center space-x-3">
            {/* 汉堡菜单按钮 (移动端显示) */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="打开菜单"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* 面包屑导航 (桌面端显示) */}
            <div className="hidden md:flex items-center space-x-2 text-sm">
              <span className="text-gray-500">列表页</span>
              <span className="text-gray-300">/</span>
              <span className="text-gray-900 font-semibold">卡片列表</span>
            </div>

            {/* Logo (移动端显示) */}
            <div className="md:hidden flex items-center space-x-2">
              <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="text-sm font-bold text-gray-900">卡片管理</span>
            </div>
          </div>

          {/* 右侧：搜索框、图标按钮、用户头像 */}
          <div className="flex items-center space-x-2 lg:space-x-3">
            {/* 桌面端搜索框 */}
            <div className="relative hidden md:block">
              <input
                type="text"
                placeholder="搜索任务、服务、规则..."
                value={searchKeyword}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-48 lg:w-72 px-4 py-2.5 pl-11 text-sm border border-gray-200 rounded-xl bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all duration-200 shadow-soft"
              />
              <span className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                🔍
              </span>
            </div>

            {/* 移动端搜索按钮 */}
            <button
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
            >
              <span className="text-lg">🔍</span>
            </button>

            {/* 通知按钮 */}
            {/* 通知按钮 */}
            <button
              onClick={handleNotifications}
              className="p-2 lg:p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105 relative group"
            >
              <span className="text-lg">💬</span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
            </button>

            {/* 设置按钮 */}
            <button
              onClick={() => navigate('/settings')}
              className="p-2 lg:p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
              title="系统设置"
            >
              <span className="text-lg">⚙️</span>
            </button>

            {/* 用户菜单 */}
            <div
              className="relative"
              onMouseEnter={() => setShowUserMenu(true)}
              onMouseLeave={() => setShowUserMenu(false)}
            >
              {/* 用户头像 */}
              <div
                className="w-8 h-8 lg:w-9 lg:h-9 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold shadow-medium hover:shadow-hover transition-all duration-200 cursor-pointer hover:scale-105"
              >
                <span className="text-sm lg:text-base">A</span>
              </div>

              {/* 下拉菜单 */}
              {showUserMenu && (
                <div className="absolute right-0 top-full pt-2 z-50">
                  <div className="bg-white rounded-xl shadow-large border border-gray-100 overflow-hidden w-40">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">admin</p>
                      <p className="text-xs text-gray-500 mt-0.5">管理员</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center space-x-2"
                    >
                      <span className="text-base">🚪</span>
                      <span>退出登录</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 移动端搜索栏（展开式） */}
      {showMobileSearch && (
        <div className="md:hidden fixed top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-soft z-10 p-4">
          <div className="relative">
            <input
              type="text"
              placeholder="搜索任务、服务、规则..."
              value={searchKeyword}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full px-4 py-3 pl-11 pr-12 text-sm border border-gray-200 rounded-xl bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all"
              autoFocus
            />
            <span className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
              🔍
            </span>
            <button
              onClick={() => setShowMobileSearch(false)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
