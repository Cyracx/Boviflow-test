import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ 
    id, 
    message, 
    type, 
    duration = 5000, 
    onClose 
}) => {
    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => onClose(id), duration);
            return () => clearTimeout(timer);
        }
    }, [id, duration, onClose]);

    const icons: Record<ToastType, React.ReactNode> = {
        success: <CheckCircle className="h-5 w-5 flex-shrink-0" />,
        error: <AlertCircle className="h-5 w-5 flex-shrink-0" />,
        info: <Info className="h-5 w-5 flex-shrink-0" />,
        warning: <AlertTriangle className="h-5 w-5 flex-shrink-0" />,
    };

    const styles: Record<ToastType, string> = {
        success: 
            'bg-green-100 dark:bg-green-900 border-l-4 border-green-500 dark:border-green-700 text-green-900 dark:text-green-100',
        error: 
            'bg-red-100 dark:bg-red-900 border-l-4 border-red-500 dark:border-red-700 text-red-900 dark:text-red-100',
        info: 
            'bg-blue-100 dark:bg-blue-900 border-l-4 border-blue-500 dark:border-blue-700 text-blue-900 dark:text-blue-100',
        warning: 
            'bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500 dark:border-yellow-700 text-yellow-900 dark:text-yellow-100',
    };

    const iconColors: Record<ToastType, string> = {
        success: 'text-green-600 dark:text-green-400',
        error: 'text-red-600 dark:text-red-400',
        info: 'text-blue-600 dark:text-blue-400',
        warning: 'text-yellow-600 dark:text-yellow-400',
    };

    return (
        <div
            className={`${styles[type]} p-4 rounded-lg flex items-start gap-3 shadow-lg animate-in fade-in slide-in-from-top-2 duration-300 max-w-sm`}
            role="alert"
        >
            <div className={iconColors[type]}>
                {icons[type]}
            </div>
            <p className="text-sm font-medium flex-1">{message}</p>
            <button
                onClick={() => onClose(id)}
                className={`flex-shrink-0 hover:opacity-70 transition-opacity ${iconColors[type]}`}
                aria-label="Close"
            >
                <X className="h-5 w-5" />
            </button>
        </div>
    );
};
