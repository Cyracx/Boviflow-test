import { useEffect, useState, useRef } from 'react';

export interface Alert {
    id: number;
    animal_id: number;
    animal_ear_number?: string;
    level: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    message: string;
    type: string;
    created_at: string;
    read_at?: string | null;
}

const alertCache = {
    data: null as any,
    timestamp: 0,
};

export function useAlerts() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const fetchedRef = useRef(false);

    useEffect(() => {
        // Solo ejecutar UNA sola vez en el ciclo de vida del componente
        if (fetchedRef.current) return;
        fetchedRef.current = true;

        fetchAlerts();

        // Auto-refresh cada 30 segundos
        const interval = setInterval(fetchAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchAlerts = async () => {
        // Si tenemos datos en caché y son recientes (< 5 segundos), usar cache
        const now = Date.now();
        if (alertCache.data && now - alertCache.timestamp < 5000) {
            setAlerts(alertCache.data.alerts || []);
            setUnreadCount(alertCache.data.count || 0);
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/alerts/unread');
            if (!response.ok) {
                console.error(
                    'Failed to fetch alerts:',
                    response.status,
                    response.statusText,
                );
                return;
            }
            const data = await response.json();
            alertCache.data = data;
            alertCache.timestamp = now;
            setAlerts(data.alerts || []);
            setUnreadCount(data.count || 0);
            console.log('Alerts fetched successfully:', data);
        } catch (error) {
            console.error('Error fetching alerts:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (alertId: number) => {
        try {
            const response = await fetch(`/api/alerts/${alertId}/read`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });

            if (response.ok) {
                setAlerts((prev) =>
                    prev.map((alert) =>
                        alert.id === alertId
                            ? { ...alert, read_at: new Date().toISOString() }
                            : alert,
                    ),
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Error marking alert as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const response = await fetch('/api/alerts/read-all', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });

            if (response.ok) {
                setAlerts((prev) =>
                    prev.map((alert) => ({
                        ...alert,
                        read_at: new Date().toISOString(),
                    })),
                );
                setUnreadCount(0);
            }
        } catch (error) {
            console.error('Error marking all alerts as read:', error);
        }
    };

    const deleteAlert = async (alertId: number) => {
        try {
            const response = await fetch(`/api/alerts/${alertId}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
            });

            if (response.ok) {
                setAlerts((prev) =>
                    prev.filter((alert) => alert.id !== alertId),
                );
            }
        } catch (error) {
            console.error('Error deleting alert:', error);
        }
    };

    // Refrescar alertas periódicamente (cada 30 segundos)
    useEffect(() => {
        const interval = setInterval(fetchAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    return {
        alerts,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        deleteAlert,
        refreshAlerts: fetchAlerts,
    };
}
