/**
 * Prompt 对话框组件
 */
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface PromptOptions {
    title?: string;
    message: string;
    placeholder?: string;
    defaultValue?: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: (value: string) => void;
    onCancel?: () => void;
}

interface PromptContextType {
    showPrompt: (options: PromptOptions) => void;
}

const PromptContext = createContext<PromptContextType | undefined>(undefined);

export const usePrompt = () => {
    const context = useContext(PromptContext);
    if (!context) {
        throw new Error('usePrompt must be used within PromptProvider');
    }
    return context;
};

interface PromptProviderProps {
    children: ReactNode;
}

export const PromptProvider = ({ children }: PromptProviderProps) => {
    const [promptState, setPromptState] = useState<PromptOptions | null>(null);
    const [inputValue, setInputValue] = useState('');

    const showPrompt = useCallback((options: PromptOptions) => {
        setInputValue(options.defaultValue || '');
        setPromptState(options);
    }, []);

    const handleConfirm = () => {
        if (promptState?.onConfirm) {
            promptState.onConfirm(inputValue);
        }
        setPromptState(null);
        setInputValue('');
    };

    const handleCancel = () => {
        if (promptState?.onCancel) {
            promptState.onCancel();
        }
        setPromptState(null);
        setInputValue('');
    };

    return (
        <PromptContext.Provider value={{ showPrompt }}>
            {children}

            {/* Prompt 对话框 */}
            {promptState && (
                <>
                    {/* 遮罩层 */}
                    <div
                        className="fixed inset-0 bg-black/50 z-[100] animate-fade-in"
                        onClick={handleCancel}
                    />

                    {/* 对话框 */}
                    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[101] w-full max-w-md px-4">
                        <div className="bg-white rounded-2xl shadow-large p-6 animate-scale-in">
                            {promptState.title && (
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{promptState.title}</h3>
                            )}
                            {promptState.message && (
                                <p className="text-gray-600 text-sm mb-4">{promptState.message}</p>
                            )}

                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder={promptState.placeholder}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm mb-4"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        handleConfirm();
                                    } else if (e.key === 'Escape') {
                                        handleCancel();
                                    }
                                }}
                            />

                            <div className="flex gap-3">
                                <button
                                    onClick={handleCancel}
                                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    {promptState.cancelText || '取消'}
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-xl hover:shadow-medium transition-all"
                                >
                                    {promptState.confirmText || '确定'}
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </PromptContext.Provider>
    );
};
