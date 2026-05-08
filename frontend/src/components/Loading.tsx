/**
 * 加载组件
 */
const Loading = () => {
  return (
    <div className="flex items-center justify-center p-16 min-h-screen">
      <div className="flex flex-col items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mb-4"></div>
        <p className="text-sm text-gray-500 font-medium">加载中...</p>
      </div>
    </div>
  );
};

export default Loading;
