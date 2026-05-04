import React, { useEffect } from 'react';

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
    duration = 10000, 
    onClose 
}) => {
    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => onClose(id), duration);
            return () => clearTimeout(timer);
        }
    }, [id, duration, onClose]);

    const icons: Record<ToastType, React.ReactNode> = {
        success: (
            <svg
                stroke="currentColor"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 flex-shrink-0"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                ></path>
            </svg>
        ),
        error: (
            <svg
                stroke="currentColor"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 flex-shrink-0"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                ></path>
            </svg>
        ),
        info: (
            <svg
                stroke="currentColor"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 flex-shrink-0"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                ></path>
            </svg>
        ),
        warning: (
            <svg
                stroke="currentColor"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 flex-shrink-0"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                ></path>
            </svg>
        ),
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
            className={`${styles[type]} p-3 rounded-lg flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-right-full duration-300 max-w-sm`}
            role="alert"
            style={{
                animation: 'slideInRight 0.3s ease-out, slideOutRight 0.3s ease-out 9.7s forwards'
            }}
        >
            <div className={iconColors[type]}>
                {icons[type]}
            </div>
            <p className="text-sm font-semibold flex-1">{message}</p>
        </div>
    );
};
