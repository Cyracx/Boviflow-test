import { Head, Link, router } from '@inertiajs/react';
import { Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';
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
    const [editingCorral, setEditingCorral] = useState<Corral | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        name: '',
        location: '',
        description: '',
        capacity: '',
        type: 'grazing',
        is_active: true,
    });
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [createForm, setCreateForm] = useState({
        name: '',
        location: '',
        description: '',
        capacity: '',
        type: 'grazing',
        is_active: true,
    });
    const [createErrors, setCreateErrors] = useState<Record<string, string>>(
        {},
    );
    const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

    const handleEditOpen = (corral: Corral) => {
        setEditingCorral(corral);
        setEditForm({
            name: corral.name,
            location: corral.location || '',
            description: corral.description || '',
            capacity: corral.capacity.toString(),
            type: corral.type,
            is_active: corral.is_active,
        });
        setEditErrors({});
        setIsEditOpen(true);
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCorral) return;
        setIsSubmittingEdit(true);
        setEditErrors({});
        router.put(route('corrals.update', editingCorral.id), editForm, {
            onSuccess: () => {
                setIsEditOpen(false);
                setEditingCorral(null);
                toast({
                    title: t('common.success'),
                    description: t('corrals.update_success'),
                });
            },
            onError: (errors) => {
                setEditErrors(errors as Record<string, string>);
                toast({
                    title: t('common.error'),
                    variant: 'destructive',
                });
            },
            onFinish: () => setIsSubmittingEdit(false),
        });
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmittingCreate(true);
        setCreateErrors({});
        router.post(route('corrals.store'), createForm, {
            onSuccess: () => {
                setIsCreateOpen(false);
                setCreateForm({
                    name: '',
                    location: '',
                    description: '',
                    capacity: '',
                    type: 'grazing',
                    is_active: true,
                });
                toast({
                    title: t('common.success'),
                    description: t('corrals.create_success'),
                });
            },
            onError: (errors) => {
                setCreateErrors(errors as Record<string, string>);
                toast({ title: t('common.error'), variant: 'destructive' });
            },
            onFinish: () => setIsSubmittingCreate(false),
        });
    };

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

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            {t('corrals.title')}
                        </h1>
                        <p className="mt-1 text-muted-foreground">
                            {corrals.length}{' '}
                            {corrals.length === 1
                                ? t('corrals.corral_singular')
                                : t('corrals.corral_plural')}
                        </p>
                    </div>
                    <Button
                        className="flex items-center gap-2"
                        onClick={() => setIsCreateOpen(true)}
                    >
                        <Plus className="h-4 w-4" />
                        {t('corrals.create_button')}
                    </Button>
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
                        <Button onClick={() => setIsCreateOpen(true)}>
                            {t('corrals.create_button')}
                        </Button>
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
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleEditOpen(corral)}
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </Button>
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

                {/* Edit Corral Dialog */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{t('corrals.edit_title')}</DialogTitle>
                            <DialogDescription>
                                {editingCorral?.name}
                            </DialogDescription>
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
                                    <InputError
                                        message={editErrors.description}
                                    />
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
                                        <InputError
                                            message={editErrors.capacity}
                                        />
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
                                <Button
                                    type="submit"
                                    disabled={isSubmittingEdit}
                                >
                                    {isSubmittingEdit
                                        ? t('common.loading')
                                        : t('common.save')}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Create Corral Dialog */}
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>
                                {t('corrals.create_title')}
                            </DialogTitle>
                            <DialogDescription>
                                {t('corrals.create_description')}
                            </DialogDescription>
                        </DialogHeader>
                        <form
                            onSubmit={handleCreateSubmit}
                            className="space-y-4"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="create-name">
                                    {t('corrals.name_label')}
                                </Label>
                                <Input
                                    id="create-name"
                                    value={createForm.name}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            name: e.target.value,
                                        })
                                    }
                                    required
                                />
                                {createErrors.name && (
                                    <InputError message={createErrors.name} />
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-location">
                                    {t('corrals.location_label')}
                                </Label>
                                <Input
                                    id="create-location"
                                    value={createForm.location}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            location: e.target.value,
                                        })
                                    }
                                />
                                {createErrors.location && (
                                    <InputError
                                        message={createErrors.location}
                                    />
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-description">
                                    {t('corrals.description_label')}
                                </Label>
                                <textarea
                                    id="create-description"
                                    className="block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                    rows={3}
                                    value={createForm.description}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            description: e.target.value,
                                        })
                                    }
                                />
                                {createErrors.description && (
                                    <InputError
                                        message={createErrors.description}
                                    />
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="create-capacity">
                                        {t('corrals.capacity_label')}
                                    </Label>
                                    <Input
                                        id="create-capacity"
                                        type="number"
                                        min="1"
                                        value={createForm.capacity}
                                        onChange={(e) =>
                                            setCreateForm({
                                                ...createForm,
                                                capacity: e.target.value,
                                            })
                                        }
                                        required
                                    />
                                    {createErrors.capacity && (
                                        <InputError
                                            message={createErrors.capacity}
                                        />
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="create-type">
                                        {t('corrals.type_label')}
                                    </Label>
                                    <select
                                        id="create-type"
                                        className="block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                        value={createForm.type}
                                        onChange={(e) =>
                                            setCreateForm({
                                                ...createForm,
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
                                    {createErrors.type && (
                                        <InputError
                                            message={createErrors.type}
                                        />
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <input
                                    id="create-is_active"
                                    type="checkbox"
                                    checked={createForm.is_active}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            is_active: e.target.checked,
                                        })
                                    }
                                    className="rounded border-border"
                                />
                                <Label
                                    htmlFor="create-is_active"
                                    className="cursor-pointer"
                                >
                                    {t('corrals.active_label')}
                                </Label>
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsCreateOpen(false)}
                                >
                                    {t('common.cancel')}
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSubmittingCreate}
                                >
                                    {isSubmittingCreate
                                        ? t('corrals.creating')
                                        : t('corrals.create_button')}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
