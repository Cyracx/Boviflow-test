import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
    useRef,
} from 'react';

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

interface AlertsContextType {
    alerts: Alert[];
    unreadCount: number;
    loading: boolean;
    refreshAlerts: () => Promise<void>;
    markAsRead: (alertId: number) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    deleteAlert: (alertId: number) => Promise<void>;
}

export const AlertsContext = createContext<AlertsContextType | undefined>(
    undefined,
);

export function AlertsContextProvider({ children }: { children: ReactNode }) {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false); // false por defecto, true solo si se está fetching
    const [fetching, setFetching] = useState(false);
    const initRef = useRef(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const initializeAlerts = () => {
        if (initRef.current) return;
        initRef.current = true;

        fetchAlerts();
        intervalRef.current = setInterval(fetchAlerts, 30000);
    };

    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    const fetchAlerts = async () => {
        if (fetching) return;

        setFetching(true);
        try {
            const response = await fetch('/api/alerts/unread');
            if (!response.ok) {
                console.error('Failed to fetch alerts:', response.status);
                return;
            }
            const data = await response.json();
            setAlerts(data.alerts || []);
            setUnreadCount(data.count || 0);
        } catch (error) {
            console.error('Error fetching alerts:', error);
        } finally {
            setLoading(false);
            setFetching(false);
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

    return (
        <AlertsContext.Provider
            value={{
                alerts,
                unreadCount,
                loading,
                refreshAlerts: fetchAlerts,
                markAsRead,
                markAllAsRead,
                deleteAlert,
                _initialize: initializeAlerts,
            }}
        >
            {children}
        </AlertsContext.Provider>
    );
}

export function useAlerts() {
    const context = useContext(AlertsContext);
    if (!context) {
        throw new Error('useAlerts must be used within AlertsContextProvider');
    }

    useEffect(() => {
        if (context._initialize) {
            context._initialize();
        }
    }, [context._initialize]);

    return context;
}
