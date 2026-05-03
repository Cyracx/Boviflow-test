import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Corral {
    id: number;
    name: string;
}

interface Movement {
    id: number;
    corral_id: number;
    corral: Corral;
    entry_date: string;
    exit_date: string | null;
    reason: string;
    notes: string | null;
    is_current: boolean;
    duration_days: number | null;
}

interface Animal {
    id: number;
    ear_number: string;
}

interface Props {
    animal: Animal;
    movements: Movement[];
}

const getReasonLabel = (reason: string): string => {
    const labels: Record<string, string> = {
        birth: 'Nacimiento',
        transfer: 'Transferencia',
        breeding: 'Reproducción',
        treatment: 'Tratamiento',
        weaning: 'Destete',
        other: 'Otro',
    };
    return labels[reason] || reason;
};

const getReasonColor = (reason: string): string => {
    const colors: Record<string, string> = {
        birth: 'bg-blue-100 text-blue-800',
        transfer: 'bg-purple-100 text-purple-800',
        breeding: 'bg-pink-100 text-pink-800',
        treatment: 'bg-red-100 text-red-800',
        weaning: 'bg-orange-100 text-orange-800',
        other: 'bg-gray-100 text-gray-800',
    };
    return colors[reason] || 'bg-gray-100 text-gray-800';
};

const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function AnimalHistory({ animal, movements }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Animales', href: route('animals.index') },
                {
                    title: animal.ear_number,
                    href: route('animals.show', animal.uuid),
                },
                { title: 'Historial de Movimientos', href: '#' },
            ]}
        >
            <Head title={`Historial de Movimientos - ${animal.ear_number}`} />

            <div className="py-8">
                <div className="mb-8 flex items-center gap-4">
                    <Link href={route('animals.show', animal.uuid)}>
                        <Button variant="outline" size="icon">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            Historial de Movimientos - {animal.ear_number}
                        </h1>
                        <p className="text-muted-foreground">
                            {movements.length} movimiento
                            {movements.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                </div>

                {movements.length === 0 ? (
                    <Card className="p-12 text-center">
                        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-2 text-lg font-semibold text-foreground">
                            Sin movimientos registrados
                        </h3>
                        <p className="text-muted-foreground">
                            Este animal no tiene movimientos entre corrales
                            registrados
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {movements.map((movement, idx) => (
                            <Card key={movement.id} className="p-6">
                                <div className="mb-4 flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="mb-2 flex items-center gap-3">
                                            <h3 className="text-lg font-bold text-foreground">
                                                {movement.corral.name}
                                            </h3>
                                            <Badge
                                                className={getReasonColor(
                                                    movement.reason,
                                                )}
                                            >
                                                {getReasonLabel(
                                                    movement.reason,
                                                )}
                                            </Badge>
                                            {movement.is_current ? (
                                                <Badge className="bg-green-100 text-green-800">
                                                    Actual
                                                </Badge>
                                            ) : (
                                                <Badge className="bg-gray-100 text-gray-800">
                                                    Histórico
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            Movimiento #{movements.length - idx}
                                        </p>
                                    </div>
                                    <Link
                                        href={route(
                                            'corrals.show',
                                            movement.corral_id,
                                        )}
                                    >
                                        <Button variant="outline" size="sm">
                                            Ver Corral
                                        </Button>
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Fecha de Entrada
                                        </p>
                                        <p className="font-semibold text-foreground">
                                            {formatDate(movement.entry_date)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Fecha de Salida
                                        </p>
                                        <p className="font-semibold text-foreground">
                                            {movement.exit_date
                                                ? formatDate(movement.exit_date)
                                                : 'Aún en el corral'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Duración
                                        </p>
                                        <p className="font-semibold text-foreground">
                                            {movement.duration_days !== null
                                                ? `${movement.duration_days} días`
                                                : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Razón
                                        </p>
                                        <p className="font-semibold text-foreground">
                                            {getReasonLabel(movement.reason)}
                                        </p>
                                    </div>
                                </div>

                                {movement.notes && (
                                    <div className="mt-4 rounded-lg border-l-4 border-indigo-500 bg-muted p-4">
                                        <p className="mb-2 text-sm text-muted-foreground">
                                            Notas
                                        </p>
                                        <p className="text-sm text-foreground">
                                            {movement.notes}
                                        </p>
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
