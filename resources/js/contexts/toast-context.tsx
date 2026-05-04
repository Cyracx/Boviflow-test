import React, { createContext, useState, useCallback } from 'react';
import { ToastType } from '@/components/ui/toast';
import { ToastContainer } from '@/components/ui/toast-container';

export interface ToastOptions {
    message: string;
    type: ToastType;
    duration?: number;
}

export interface ToastContextType {
    addToast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(
    undefined,
);

interface ToastItem extends ToastOptions {
    id: string;
}

interface ToastProviderProps {
    children: React.ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const addToast = useCallback((options: ToastOptions) => {
        const id = Math.random().toString(36).slice(2);
        const newToast: ToastItem = {
            id,
            ...options,
        };

        setToasts((prev) => [...prev, newToast]);

        // Auto remove after duration
        if (options.duration !== 0) {
            const duration = options.duration ?? 10000;
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
            }, duration);
        }
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            <>
                {children}
                <ToastContainer toasts={toasts} onClose={removeToast} />
            </>
        </ToastContext.Provider>
    );
};
