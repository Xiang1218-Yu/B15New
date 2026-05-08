/**
 * 数据统计页面
 */
import { Link } from 'react-router-dom';

const StatisticsPage = () => {
  return (
    <div className="p-8 min-h-screen flex items-center justify-center">
      <div className="max-w-lg w-full text-center">
        {/* 图标 */}
        <div className="mb-6 flex justify-center">
          <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center shadow-soft">
            <span className="text-5xl">📊</span>
          </div>
        </div>

        {/* 标题 */}
        <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
          数据统计
        </h1>

        {/* 副标题 */}
        <p className="text-lg text-gray-500 mb-6">
          页面正在开发中
        </p>

        {/* 描述 */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 shadow-soft border border-gray-200/50">
          <p className="text-sm text-gray-600 leading-relaxed">
            我们正在努力开发这个功能，为您提供详细的数据统计和分析能力。
            <br />
            敬请期待！
          </p>
        </div>

        {/* 返回按钮 */}
        <div className="mt-8">
          <Link
            to="/cards"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-medium hover:shadow-hover transition-all duration-200 hover:scale-[1.02]"
          >
            <span className="mr-2">←</span>
            返回卡片列表
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPage;
