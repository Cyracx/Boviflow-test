import { useContext } from 'react';
import { AlertsContext } from '@/contexts/alerts-context';

export function useAlerts() {
    const context = useContext(AlertsContext);

    if (!context) {


        return {
            alerts: [],
            unreadCount: 0,
            loading: false,
            refreshAlerts: async () => {},
            markAsRead: async () => {},
            markAllAsRead: async () => {},
            deleteAlert: async () => {},
        };
    }

    return context;
}
