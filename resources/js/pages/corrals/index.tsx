import { Head, Link, router } from '@inertiajs/react';
import { Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface Corral {
    id: number;
    name: string;
    location: string | null;
    description: string | null;
    type: string;
    capacity: number;
    is_active: boolean;
    current_occupancy: number;
    available_capacity: number;
    occupancy_percentage: number;
    is_full: boolean;
    animals_count: number;
}

interface Props {
    corrals: Corral[];
}

const getTypeLabel = (type: string, t: (key: string) => string): string => {
    const labels: Record<string, string> = {
        breeding: t('corrals.type_breeding'),
        grazing: t('corrals.type_grazing'),
        quarantine: t('corrals.type_quarantine'),
        hospital: t('corrals.type_hospital'),
        weaning: t('corrals.type_weaning'),
        fattening: t('corrals.type_fattening'),
        other: t('corrals.type_other'),
    };
    return labels[type] || type;
};

const getTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
        breeding: 'bg-blue-100 text-blue-800',
        grazing: 'bg-green-100 text-green-800',
        quarantine: 'bg-yellow-100 text-yellow-800',
        hospital: 'bg-red-100 text-red-800',
        weaning: 'bg-purple-100 text-purple-800',
        fattening: 'bg-orange-100 text-orange-800',
        other: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
};

export default function CorralsIndex({ corrals }: Props) {
    const { t } = useTranslation();
    const { toast } = useToast();
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async (id: number) => {
        setIsDeleting(true);
        router.delete(route('corrals.destroy', id), {
            onSuccess: () => {
                toast({
                    title: t('common.success'),
                    description: t('corrals.delete_success'),
                });
                setDeleteId(null);
            },
            onError: (error) => {
                toast({
                    title: t('common.error'),
                    description: error.error || t('corrals.delete_error'),
                    variant: 'destructive',
                });
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: t('corrals.title'), href: '#' }]}>
            <Head title={t('corrals.title')} />

            <div className="py-8">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            {t('corrals.title')}
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            {corrals.length}{' '}
                            {corrals.length === 1
                                ? t('corrals.corral_singular')
                                : t('corrals.corral_plural')}
                        </p>
                    </div>
                    <Link href={route('corrals.create')}>
                        <Button className="flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            {t('corrals.create_button')}
                        </Button>
                    </Link>
                </div>

                {corrals.length === 0 ? (
                    <Card className="p-12 text-center">
                        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-2 text-lg font-semibold text-foreground">
                            {t('corrals.no_corrals')}
                        </h3>
                        <p className="mb-6 text-muted-foreground">
                            {t('corrals.no_corrals_message')}
                        </p>
                        <Link href={route('corrals.create')}>
                            <Button>{t('corrals.create_button')}</Button>
                        </Link>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {corrals.map((corral) => (
                            <Card
                                key={corral.id}
                                className="p-6 transition-shadow hover:shadow-lg"
                            >
                                <div className="mb-4 flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-foreground">
                                            {corral.name}
                                        </h3>
                                        {corral.location && (
                                            <p className="text-sm text-muted-foreground">
                                                {corral.location}
                                            </p>
                                        )}
                                    </div>
                                    <Badge
                                        className={getTypeColor(corral.type)}
                                    >
                                        {getTypeLabel(corral.type, t)}
                                    </Badge>
                                </div>

                                {corral.description && (
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        {corral.description}
                                    </p>
                                )}

                                <div className="mb-6 space-y-3 border-t border-border pt-4">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">
                                            {t('corrals.capacity_label')}
                                        </span>
                                        <span className="text-sm font-semibold">
                                            {corral.capacity}{' '}
                                            {t('corrals.animals_label')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">
                                            {t('corrals.occupancy_label')}
                                        </span>
                                        <span className="text-sm font-semibold">
                                            {corral.current_occupancy}/
                                            {corral.capacity} (
                                            {corral.occupancy_percentage.toFixed(
                                                1,
                                            )}
                                            %)
                                        </span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-gray-200">
                                        <div
                                            className={`h-2 rounded-full transition-all ${
                                                corral.occupancy_percentage > 80
                                                    ? 'bg-red-500'
                                                    : 'bg-green-500'
                                            }`}
                                            style={{
                                                width: `${Math.min(100, corral.occupancy_percentage)}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Link
                                        href={route('corrals.show', corral.id)}
                                        className="flex-1"
                                    >
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                        >
                                            {t('common.view_details')}
                                        </Button>
                                    </Link>
                                    <Link
                                        href={route('corrals.edit', corral.id)}
                                    >
                                        <Button variant="outline" size="icon">
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                    </Link>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setDeleteId(corral.id)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>

                                {!corral.is_active && (
                                    <div className="mt-3 rounded border border-yellow-200 bg-yellow-50 px-3 py-2 text-xs text-yellow-700">
                                        {t('corrals.inactive_status')}
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                )}

                {/* Delete Confirmation Dialog */}
                <Dialog
                    open={deleteId !== null}
                    onOpenChange={() => setDeleteId(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {t('common.confirm_delete')}
                            </DialogTitle>
                            <DialogDescription>
                                {t('corrals.confirm_delete_message')}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setDeleteId(null)}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() =>
                                    deleteId && handleDelete(deleteId)
                                }
                                disabled={isDeleting}
                            >
                                {isDeleting
                                    ? t('common.deleting')
                                    : t('common.delete')}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
