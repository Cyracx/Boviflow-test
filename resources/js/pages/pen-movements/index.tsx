import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface Corral {
    id: number;
    name: string;
}

interface Animal {
    id: number;
    ear_number: string;
}

interface Movement {
    id: number;
    animal: Animal;
    corral: Corral;
    entry_date: string;
    exit_date: string | null;
    reason: string;
    notes: string | null;
    is_current: boolean;
    duration_days: number | null;
}

interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
    path: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedMovements {
    data: Movement[];
    links: PaginationLink[];
    meta: PaginationMeta;
}

interface Props {
    movements: PaginatedMovements;
}

const getReasonLabel = (reason: string, t: (key: string) => string): string => {
    const labels: Record<string, string> = {
        birth: t('pen_movements.movement_entry'),
        transfer: 'Transferencia',
        breeding: 'Reproducción',
        treatment: 'Tratamiento',
        weaning: t('corrals.type_weaning'),
        other: t('corrals.type_other'),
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

export default function PenMovementsIndex({ movements }: Props) {
    const { t } = useTranslation();
    return (
        <AppLayout
            breadcrumbs={[{ title: t('pen_movements.title'), href: '#' }]}
        >
            <Head title={t('pen_movements.title')} />

            <div className="py-8">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">
                        {t('pen_movements.title')}
                    </h1>
                    <p className="mb-8 text-muted-foreground">
                        {t('common.total')}: {movements.meta.total}
                    </p>
                </div>

                {movements.data.length === 0 ? (
                    <Card className="p-12 text-center">
                        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-2 text-lg font-semibold text-foreground">
                            {t('pen_movements.no_movements')}
                        </h3>
                        <p className="text-muted-foreground">
                            {t('pen_movements.no_movements_message')}
                        </p>
                    </Card>
                ) : (
                    <Card className="p-6">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.animal_id')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.corral_name')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.entry_date')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.exit_date')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.duration')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.reason')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('pen_movements.status')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {movements.data.map((movement) => (
                                        <tr
                                            key={movement.id}
                                            className="border-b border-border hover:bg-muted/50"
                                        >
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={route(
                                                        'animals.show',
                                                        movement.animal.id,
                                                    )}
                                                    className="font-semibold text-indigo-600 hover:underline"
                                                >
                                                    {movement.animal.ear_number}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={route(
                                                        'corrals.show',
                                                        movement.corral.id,
                                                    )}
                                                    className="text-indigo-600 hover:underline"
                                                >
                                                    {movement.corral.name}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {formatDate(
                                                    movement.entry_date,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {movement.exit_date
                                                    ? formatDate(
                                                          movement.exit_date,
                                                      )
                                                    : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {movement.duration_days !== null
                                                    ? `${movement.duration_days} ${t('common.days')}`
                                                    : '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    className={getReasonColor(
                                                        movement.reason,
                                                    )}
                                                >
                                                    {getReasonLabel(
                                                        movement.reason,
                                                        t,
                                                    )}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                {movement.is_current ? (
                                                    <Badge className="bg-green-100 text-green-800">
                                                        {t(
                                                            'pen_movements.movement_entry',
                                                        )}
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-gray-100 text-gray-800">
                                                        {t(
                                                            'pen_movements.movement_exit',
                                                        )}
                                                    </Badge>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {movements.meta.last_page > 1 && (
                            <div className="mt-6 flex items-center justify-between border-t border-border px-4 py-2">
                                <div className="text-sm text-muted-foreground">
                                    {t('common.showing')} {movements.meta.from}{' '}
                                    a {movements.meta.to} de{' '}
                                    {movements.meta.total}
                                </div>
                                <div className="flex gap-2">
                                    {movements.links.map((link, idx) => {
                                        if (link.label === '&laquo; Previous') {
                                            return (
                                                <Link
                                                    key={idx}
                                                    href={link.url || '#'}
                                                    preserve-scroll
                                                >
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        disabled={!link.url}
                                                    >
                                                        <ChevronLeft className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            );
                                        }
                                        if (link.label === 'Next &raquo;') {
                                            return (
                                                <Link
                                                    key={idx}
                                                    href={link.url || '#'}
                                                    preserve-scroll
                                                >
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        disabled={!link.url}
                                                    >
                                                        <ChevronRight className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            );
                                        }
                                        if (!isNaN(Number(link.label))) {
                                            return (
                                                <Link
                                                    key={idx}
                                                    href={link.url || '#'}
                                                    preserve-scroll
                                                >
                                                    <Button
                                                        variant={
                                                            link.active
                                                                ? 'default'
                                                                : 'outline'
                                                        }
                                                        size="sm"
                                                    >
                                                        {link.label}
                                                    </Button>
                                                </Link>
                                            );
                                        }
                                        return null;
                                    })}
                                </div>
                            </div>
                        )}
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
