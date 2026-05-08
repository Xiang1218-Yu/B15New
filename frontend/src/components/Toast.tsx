/**
 * Toast 提示组件
 */
import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
    duration?: number;
}

const Toast = ({ message, type, onClose, duration = 3000 }: ToastProps) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success':
                return '✓';
            case 'error':
                return '✕';
            case 'warning':
                return '⚠';
            case 'info':
                return 'ℹ';
            default:
                return 'ℹ';
        }
    };

    const getStyles = () => {
        switch (type) {
            case 'success':
                return 'bg-success-50 text-success-700 border-success-200';
            case 'error':
                return 'bg-danger-50 text-danger-700 border-danger-200';
            case 'warning':
                return 'bg-warning-50 text-warning-700 border-warning-200';
            case 'info':
                return 'bg-primary-50 text-primary-700 border-primary-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const getIconStyles = () => {
        switch (type) {
            case 'success':
                return 'bg-success-500 text-white';
            case 'error':
                return 'bg-danger-500 text-white';
            case 'warning':
                return 'bg-warning-500 text-white';
            case 'info':
                return 'bg-primary-500 text-white';
            default:
                return 'bg-gray-500 text-white';
        }
    };

    return (
        <div className="animate-slide-in-down">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${getStyles()} shadow-large backdrop-blur-sm min-w-[300px] max-w-md`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getIconStyles()} flex-shrink-0 font-bold text-sm`}>
                    {getIcon()}
                </div>
                <span className="text-sm font-medium flex-1">{message}</span>
                <button
                    onClick={onClose}
                    className="text-current opacity-50 hover:opacity-100 transition-opacity"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default Toast;
