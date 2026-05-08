/**
 * 创建卡片组件
 */
interface CreateCardProps {
  onClick: () => void;
}

const CreateCard = ({ onClick }: CreateCardProps) => {
  return (
    <div
      onClick={onClick}
      className="bg-gradient-to-br from-white to-gray-50 rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-400 hover:bg-gradient-to-br hover:from-primary-50 hover:to-primary-100 transition-all duration-300 cursor-pointer p-6 flex flex-col items-center justify-center min-h-[200px] group hover:shadow-hover hover:-translate-y-1"
    >
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 group-hover:from-primary-200 group-hover:to-primary-300 flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110">
        <div className="text-3xl text-primary-600 font-bold group-hover:text-primary-700">+</div>
      </div>
      <p className="text-sm font-semibold text-gray-600 group-hover:text-primary-700 text-center transition-colors">点击创建质检内容队列</p>
    </div>
  );
};

export default CreateCard;
