import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authService.login(username, password);
            navigate('/');
        } catch (err) {
            setError('用户名或密码错误');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600">
            <div className="w-full max-w-md">
                {/* 登录卡片 */}
                <div className="bg-white rounded-2xl shadow-large p-8">
                    {/* Logo 和标题 */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-medium mb-4">
                            <span className="text-white font-bold text-2xl">C</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">卡片管理系统</h1>
                        <p className="text-sm text-gray-500 mt-1">CardAdmin Management Platform</p>
                    </div>

                    {/* 登录表单 */}
                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* 用户名输入 */}
                        <div>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                                    👤
                                </span>
                                <input
                                    type="text"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm placeholder-gray-400"
                                    placeholder="用户名"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* 密码输入 */}
                        <div>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                                    🔒
                                </span>
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm placeholder-gray-400"
                                    placeholder="密码"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* 错误提示 */}
                        {error && (
                            <div className="bg-danger-50 border border-danger-200 text-danger-600 px-4 py-3 rounded-xl text-sm text-center">
                                {error}
                            </div>
                        )}

                        {/* 登录按钮 */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-medium hover:shadow-hover transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            {loading ? '登录中...' : '登录'}
                        </button>
                    </form>

                    {/* 默认账号提示 */}
                    <div className="mt-6 pt-6 border-t border-gray-100">
                        <p className="text-center text-xs text-gray-500">
                            默认账号: <span className="font-medium text-gray-700">admin</span> / <span className="font-medium text-gray-700">password123</span>
                        </p>
                    </div>
                </div>

                {/* 底部版权 */}
                <div className="text-center mt-6">
                    <p className="text-sm text-white/80">
                        © 2026 卡片管理系统. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
