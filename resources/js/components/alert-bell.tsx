import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAlerts as useAlertsContext } from '@/hooks/use-alerts-context';
import { lazy, Suspense } from 'react';

interface AlertBellProps {
    onOpenPanel: () => void;
}

function AlertBellContent({ onOpenPanel }: AlertBellProps) {
    try {
        const { unreadCount } = useAlertsContext();

        return (
            <Button
                variant="ghost"
                size="icon"
                onClick={onOpenPanel}
                className="relative"
                title="Alertas"
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </Button>
        );
    } catch (error) {
        console.error('AlertBell error:', error);
        // Renderizar botón vacío en caso de error
        return (
            <Button
                variant="ghost"
                size="icon"
                onClick={onOpenPanel}
                className="relative"
                title="Alertas"
            >
                <Bell className="h-5 w-5" />
            </Button>
        );
    }
}

export function AlertBell({ onOpenPanel }: AlertBellProps) {
    return (
        <Suspense
            fallback={
                <Button variant="ghost" size="icon">
                    <Bell className="h-5 w-5" />
                </Button>
            }
        >
            <AlertBellContent onOpenPanel={onOpenPanel} />
        </Suspense>
    );
}
