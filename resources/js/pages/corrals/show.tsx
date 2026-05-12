import { Head, Link, router } from '@inertiajs/react';
import { Edit2, ChevronLeft, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import InputError from '@/components/input-error';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface Animal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: string;
    birth_date: string;
    status: string;
    current_weight: number;
    formatted_age: string;
}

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
    animals: Animal[];
    created_at: string;
    updated_at: string;
}

interface Props {
    corral: Corral;
}

const getTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
        breeding: 'Cría',
        grazing: 'Pastoreo',
        quarantine: 'Cuarentena',
        hospital: 'Hospital',
        weaning: 'Destete',
        fattening: 'Engorde',
        other: 'Otro',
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

const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string }> = {
        active: { bg: 'bg-green-100', text: 'text-green-800' },
        sold: { bg: 'bg-gray-100', text: 'text-gray-800' },
        deceased: { bg: 'bg-red-100', text: 'text-red-800' },
    };
    return badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
};

export default function Show({ corral }: Props) {
    const { t } = useTranslation();
    const { toast } = useToast();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        name: corral.name,
        location: corral.location || '',
        description: corral.description || '',
        capacity: corral.capacity.toString(),
        type: corral.type,
        is_active: corral.is_active,
    });
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setEditErrors({});
        router.put(route('corrals.update', corral.id), editForm, {
            onSuccess: () => {
                setIsEditOpen(false);
                toast({
                    title: t('common.success'),
                    description: t('corrals.update_success'),
                });
            },
            onError: (errors) => {
                setEditErrors(errors as Record<string, string>);
                toast({ title: t('common.error'), variant: 'destructive' });
            },
            onFinish: () => setIsSubmitting(false),
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Corrales', href: route('corrals.index') },
                { title: corral.name, href: '#' },
            ]}
        >
            <Head title={corral.name} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center gap-4">
                    <Link href={route('corrals.index')}>
                        <Button variant="outline" size="icon">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-foreground">
                            {corral.name}
                        </h1>
                        {corral.location && (
                            <p className="text-muted-foreground">
                                {corral.location}
                            </p>
                        )}
                    </div>
                    <Button
                        className="flex items-center gap-2"
                        onClick={() => setIsEditOpen(true)}
                    >
                        <Edit2 className="h-4 w-4" />
                        {t('common.edit')}
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {/* Información General */}
                    <Card className="p-6">
                        <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase">
                            Información General
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Tipo
                                </p>
                                <Badge className={getTypeColor(corral.type)}>
                                    {getTypeLabel(corral.type)}
                                </Badge>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Estado
                                </p>
                                <p className="text-sm font-semibold">
                                    {corral.is_active ? 'Activo' : 'Inactivo'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Descripción
                                </p>
                                <p className="text-sm">
                                    {corral.description || 'Sin descripción'}
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Capacidad */}
                    <Card className="p-6">
                        <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase">
                            Capacidad
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Capacidad Total
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {corral.capacity}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    animales
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Disponible
                                </p>
                                <p
                                    className={`text-lg font-bold ${corral.is_full ? 'text-red-600' : 'text-green-600'}`}
                                >
                                    {corral.available_capacity}
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Ocupación */}
                    <Card className="p-6">
                        <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase">
                            Ocupación
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Ocupados
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {corral.current_occupancy}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    de {corral.capacity}
                                </p>
                            </div>
                            <div>
                                <p className="mb-2 text-sm text-muted-foreground">
                                    Porcentaje
                                </p>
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
                                <p className="mt-1 text-xs font-semibold">
                                    {corral.occupancy_percentage.toFixed(1)}%
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Animales en el Corral */}
                <Card className="p-6">
                    <h2 className="mb-6 text-xl font-bold text-foreground">
                        Animales en el Corral ({corral.animals.length})
                    </h2>

                    {corral.animals.length === 0 ? (
                        <div className="py-12 text-center">
                            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                            <p className="text-muted-foreground">
                                No hay animales en este corral
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            {t('animals.arete')}
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            Sexo
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            Edad
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            Peso (kg)
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            Estado
                                        </th>
                                        <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                                            Acciones
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {corral.animals.map((animal) => {
                                        const statusBadge = getStatusBadge(
                                            animal.status,
                                        );
                                        return (
                                            <tr
                                                key={animal.id}
                                                className="border-b border-border hover:bg-muted/50"
                                            >
                                                <td className="px-4 py-3 font-semibold">
                                                    <Link
                                                        href={`/animals/${animal.uuid}`}
                                                        className="text-indigo-600 hover:underline"
                                                    >
                                                        {animal.ear_number}
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {animal.sex === 'M'
                                                        ? 'Macho'
                                                        : 'Hembra'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {animal.formatted_age}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {animal.current_weight ||
                                                        '-'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge
                                                        className={`${statusBadge.bg} ${statusBadge.text}`}
                                                    >
                                                        {animal.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Link
                                                        href={`/animals/${animal.uuid}`}
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            {t('buttons.view')}
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>

            {/* Edit Corral Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{t('corrals.edit_title')}</DialogTitle>
                        <DialogDescription>{corral.name}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">
                                {t('corrals.name_label')}
                            </Label>
                            <Input
                                id="edit-name"
                                value={editForm.name}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        name: e.target.value,
                                    })
                                }
                                required
                            />
                            {editErrors.name && (
                                <InputError message={editErrors.name} />
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-location">
                                {t('corrals.location_label')}
                            </Label>
                            <Input
                                id="edit-location"
                                value={editForm.location}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        location: e.target.value,
                                    })
                                }
                            />
                            {editErrors.location && (
                                <InputError message={editErrors.location} />
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-description">
                                {t('corrals.description_label')}
                            </Label>
                            <textarea
                                id="edit-description"
                                className="block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                rows={3}
                                value={editForm.description}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        description: e.target.value,
                                    })
                                }
                            />
                            {editErrors.description && (
                                <InputError message={editErrors.description} />
                            )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-capacity">
                                    {t('corrals.capacity_label')}
                                </Label>
                                <Input
                                    id="edit-capacity"
                                    type="number"
                                    min="1"
                                    value={editForm.capacity}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            capacity: e.target.value,
                                        })
                                    }
                                    required
                                />
                                {editErrors.capacity && (
                                    <InputError message={editErrors.capacity} />
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-type">
                                    {t('corrals.type_label')}
                                </Label>
                                <select
                                    id="edit-type"
                                    className="block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                    value={editForm.type}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            type: e.target.value,
                                        })
                                    }
                                >
                                    <option value="breeding">
                                        {t('corrals.type_breeding')}
                                    </option>
                                    <option value="grazing">
                                        {t('corrals.type_grazing')}
                                    </option>
                                    <option value="quarantine">
                                        {t('corrals.type_quarantine')}
                                    </option>
                                    <option value="hospital">
                                        {t('corrals.type_hospital')}
                                    </option>
                                    <option value="weaning">
                                        {t('corrals.type_weaning')}
                                    </option>
                                    <option value="fattening">
                                        {t('corrals.type_fattening')}
                                    </option>
                                    <option value="other">
                                        {t('corrals.type_other')}
                                    </option>
                                </select>
                                {editErrors.type && (
                                    <InputError message={editErrors.type} />
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                id="edit-is_active"
                                type="checkbox"
                                checked={editForm.is_active}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        is_active: e.target.checked,
                                    })
                                }
                                className="rounded border-border"
                            />
                            <Label
                                htmlFor="edit-is_active"
                                className="cursor-pointer"
                            >
                                {t('corrals.active_label')}
                            </Label>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditOpen(false)}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? t('common.loading')
                                    : t('common.save')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
