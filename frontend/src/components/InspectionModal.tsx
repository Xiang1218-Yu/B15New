/**
 * 质检处理弹窗组件
 */
import { useState, useEffect } from 'react';
import { taskApi } from '../services/api';

interface InspectionModalProps {
    taskId: number | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

type StepStatus = 'waiting' | 'processing' | 'completed' | 'error';

interface Step {
    id: number;
    label: string;
    status: StepStatus;
}

const InspectionModal = ({ taskId, isOpen, onClose, onSuccess }: InspectionModalProps) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [steps, setSteps] = useState<Step[]>([
        { id: 1, label: '连接质检服务', status: 'waiting' },
        { id: 2, label: '扫描任务内容', status: 'waiting' },
        { id: 3, label: '综合分析', status: 'waiting' },
        { id: 4, label: '生成质检报告', status: 'waiting' },
    ]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen && taskId) {
            startInspection();
        } else {
            // 重置状态
            setCurrentStep(0);
            setSteps(steps.map(s => ({ ...s, status: 'waiting' })));
            setError(null);
        }
    }, [isOpen, taskId]);

    const updateStepStatus = (index: number, status: StepStatus) => {
        setSteps(prev => prev.map((s, i) => i === index ? { ...s, status } : s));
    };

    const startInspection = async () => {
        if (!taskId) return;

        try {
            // 步骤 1: 连接服务
            updateStepStatus(0, 'processing');
            await new Promise(resolve => setTimeout(resolve, 800));
            updateStepStatus(0, 'completed');
            setCurrentStep(1);

            // 步骤 2: 扫描内容
            updateStepStatus(1, 'processing');
            await new Promise(resolve => setTimeout(resolve, 1200));
            updateStepStatus(1, 'completed');
            setCurrentStep(2);

            // 步骤 3: AI 分析 (同时调用实际 API)
            updateStepStatus(2, 'processing');
            // 这里并行执行实际 API 调用和最小展示时间
            const [apiResult] = await Promise.all([
                taskApi.inspectTask(taskId),
                new Promise(resolve => setTimeout(resolve, 2000)) // 至少展示 2秒动画
            ]);
            updateStepStatus(2, 'completed');
            setCurrentStep(3);

            // 步骤 4: 生成报告
            updateStepStatus(3, 'processing');
            await new Promise(resolve => setTimeout(resolve, 800));
            updateStepStatus(3, 'completed');

            // 完成
            await new Promise(resolve => setTimeout(resolve, 500));
            onSuccess();
            onClose();

        } catch (err: any) {
            console.error(err);
            setError('质检过程发生错误，请稍后重试');
            updateStepStatus(currentStep, 'error');
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black/50 z-[100] animate-fade-in" />
            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[101] w-full max-w-md px-4">
                <div className="bg-white rounded-2xl shadow-large p-6 animate-scale-in">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">正在执行内容质检</h3>

                    <div className="space-y-6">
                        {steps.map((step, index) => (
                            <div key={step.id} className="flex items-center">
                                {/* 状态图标 */}
                                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300
                  ${step.status === 'completed' ? 'bg-success-100 text-success-600' :
                                        step.status === 'processing' ? 'bg-primary-100 text-primary-600 animate-pulse' :
                                            step.status === 'error' ? 'bg-danger-100 text-danger-600' : 'bg-gray-100 text-gray-400'}
                `}>
                                    {step.status === 'completed' && (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                    {step.status === 'processing' && (
                                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    )}
                                    {step.status === 'error' && (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    )}
                                    {step.status === 'waiting' && (
                                        <span className="text-sm font-bold">{index + 1}</span>
                                    )}
                                </div>

                                {/* 标签和连线 */}
                                <div className="ml-4 flex-1 relative">
                                    <p className={`text-sm font-medium transition-colors duration-300 ${step.status === 'processing' ? 'text-primary-600' :
                                        step.status === 'completed' ? 'text-gray-900' :
                                            'text-gray-500'
                                        }`}>
                                        {step.label}
                                    </p>

                                    {/* 连接线 (除最后一个) */}
                                    {index < steps.length - 1 && (
                                        <div className="absolute left-[-20px] top-8 w-0.5 h-6 bg-gray-100">
                                            <div
                                                className="w-full bg-success-500 transition-all duration-500 ease-in-out"
                                                style={{
                                                    height: step.status === 'completed' ? '100%' : '0%'
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {error && (
                        <div className="mt-6 p-3 bg-danger-50 text-danger-700 text-sm rounded-xl flex items-center">
                            <span className="mr-2">⚠</span> {error}
                        </div>
                    )}

                    {error && (
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                            >
                                关闭
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default InspectionModal;
