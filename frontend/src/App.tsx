import { BrowserRouter, Routes, Route, Navigate, Outlet, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useState, ReactNode } from 'react';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import CardListPage from './pages/index';
import StatisticsPage from './pages/StatisticsPage';
import SettingsPage from './pages/SettingsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import LoginPage from './pages/LoginPage';
import { authService } from './services/auth';
import { ToastProvider } from './components/ToastContainer';
import { ConfirmProvider } from './components/ConfirmDialog';
import { PromptProvider } from './components/PromptDialog';

// 布局组件
const Layout = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchKeyword = searchParams.get('q') || '';
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchChange = (keyword: string) => {
    // 如果有关键词且当前不仅仅是在卡片列表页（例如在其他页面），跳转到卡片列表页
    if (keyword && !location.pathname.startsWith('/cards') && location.pathname !== '/') {
      navigate(`/cards?q=${encodeURIComponent(keyword)}`);
    } else {
      // 正常更新参数
      if (keyword) {
        setSearchParams({ q: keyword });
      } else {
        setSearchParams({});
      }
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* 左侧导航栏 */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* 遮罩层 (移动端) */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* 主内容区 */}
      <div className="flex-1 lg:ml-64 w-full">
        {/* 顶部页头 */}
        <Header
          searchKeyword={searchKeyword}
          onSearchChange={handleSearchChange}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />

        {/* 主内容 */}
        <main className="mt-16">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// 路由守卫组件
interface PrivateRouteProps {
  children: ReactNode;
}

const PrivateRoute = ({ children }: PrivateRouteProps) => {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <PromptProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }>
                <Route path="/" element={<Navigate to="/cards" replace />} />
                <Route path="/cards" element={<CardListPage />} />
                <Route path="/statistics" element={<StatisticsPage />} />
                <Route path="/audit-logs" element={<AuditLogsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </PromptProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}

export default App;
