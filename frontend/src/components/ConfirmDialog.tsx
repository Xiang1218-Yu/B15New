/**
 * 确认对话框组件
 */
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface ConfirmOptions {
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel?: () => void;
}

interface ConfirmContextType {
    showConfirm: (options: ConfirmOptions) => void;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export const useConfirm = () => {
    const context = useContext(ConfirmContext);
    if (!context) {
        throw new Error('useConfirm must be used within ConfirmProvider');
    }
    return context;
};

interface ConfirmProviderProps {
    children: ReactNode;
}

export const ConfirmProvider = ({ children }: ConfirmProviderProps) => {
    const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);

    const showConfirm = useCallback((options: ConfirmOptions) => {
        setConfirmState(options);
    }, []);

    const handleConfirm = () => {
        if (confirmState?.onConfirm) {
            confirmState.onConfirm();
        }
        setConfirmState(null);
    };

    const handleCancel = () => {
        if (confirmState?.onCancel) {
            confirmState.onCancel();
        }
        setConfirmState(null);
    };

    return (
        <ConfirmContext.Provider value={{ showConfirm }}>
            {children}

            {/* 确认对话框 */}
            {confirmState && (
                <>
                    {/* 遮罩层 */}
                    <div
                        className="fixed inset-0 bg-black/50 z-[100] animate-fade-in"
                        onClick={handleCancel}
                    />

                    {/* 对话框 */}
                    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[101] w-full max-w-md px-4">
                        <div className="bg-white rounded-2xl shadow-large p-6 animate-scale-in">
                            {confirmState.title && (
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{confirmState.title}</h3>
                            )}
                            <p className="text-gray-600 text-sm mb-6">{confirmState.message}</p>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleCancel}
                                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    {confirmState.cancelText || '取消'}
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-xl hover:shadow-medium transition-all"
                                >
                                    {confirmState.confirmText || '确定'}
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </ConfirmContext.Provider>
    );
};
