import { useContext } from 'react';
import { AlertsContext } from '@/contexts/alerts-context';

export function useAlerts() {
    const context = useContext(AlertsContext);

    if (!context) {
        // Retornar contexto vacío en lugar de lanzar error
        // Esto permite que el componente se renderice incluso sin alertas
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
