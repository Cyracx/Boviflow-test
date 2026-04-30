import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { X, Trash2, CheckCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useAlerts } from '@/hooks/use-alerts-context';
import { useTranslation } from '@/hooks/use-translation';

interface AlertsPanelProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const levelColorMap: Record<string, string> = {
    critical: 'destructive',
    high: 'orange',
    medium: 'yellow',
    low: 'secondary',
};

const levelLabelMap: Record<string, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
};

export function AlertsPanel({ open, onOpenChange }: AlertsPanelProps) {
    const { t } = useTranslation();
    const { alerts, markAsRead, markAllAsRead, deleteAlert } = useAlerts();

    const unreadAlerts = alerts.filter((a) => !a.read_at);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:w-96">
                <SheetHeader className="space-y-4">
                    <div className="flex items-center justify-between">
                        <SheetTitle>
                            Alertas{' '}
                            {unreadAlerts.length > 0 &&
                                `(${unreadAlerts.length})`}
                        </SheetTitle>
                        {unreadAlerts.length > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={markAllAsRead}
                                className="text-xs"
                            >
                                <CheckCheck className="mr-1 h-4 w-4" />
                                Marcar todas como leídas
                            </Button>
                        )}
                    </div>
                </SheetHeader>

                <div className="max-h-[calc(100vh-120px)] space-y-3 overflow-y-auto py-4">
                    {alerts.length === 0 ? (
                        <div className="py-8 text-center text-muted-foreground">
                            <p>No hay alertas</p>
                        </div>
                    ) : (
                        alerts.map((alert) => (
                            <div
                                key={alert.id}
                                className={`rounded-lg border p-3 transition-colors ${
                                    alert.read_at
                                        ? 'border-border bg-muted'
                                        : 'border-primary/50 bg-card'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant={
                                                    levelColorMap[
                                                        alert.level
                                                    ] as any
                                                }
                                                className="text-xs"
                                            >
                                                {levelLabelMap[alert.level]}
                                            </Badge>
                                            <span className="text-xs text-muted-foreground">
                                                {formatDistanceToNow(
                                                    new Date(alert.created_at),
                                                    {
                                                        locale: es,
                                                        addSuffix: true,
                                                    },
                                                )}
                                            </span>
                                        </div>

                                        <p className="font-semibold text-foreground">
                                            {alert.title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {alert.message}
                                        </p>

                                        {alert.animal_ear_number && (
                                            <p className="text-xs text-muted-foreground">
                                                Animal:{' '}
                                                {alert.animal_ear_number}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex gap-1">
                                        {!alert.read_at && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    markAsRead(alert.id)
                                                }
                                                title="Marcar como leída"
                                            >
                                                <CheckCheck className="h-4 w-4" />
                                            </Button>
                                        )}

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                deleteAlert(alert.id)
                                            }
                                            title="Eliminar"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
