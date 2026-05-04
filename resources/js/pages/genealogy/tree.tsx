import { Head } from '@inertiajs/react';
import { Edit2, Loader } from 'lucide-react';
import React, { useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface ParentsData {
    father?: {
        id: number;
        ear_number: string;
        birth_date: string;
    };
    mother?: {
        id: number;
        ear_number: string;
        birth_date: string;
    };
}

interface Props {
    animal: Animal;
    availableAnimals?: Animal[];
}

export default function GenealogyTree({
    animal,
    availableAnimals = [],
}: Props) {
    const { t } = useTranslation();
    const [parents, setParents] = useState<ParentsData | null>(null);
    const [children, setChildren] = useState<Animal[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingParents, setEditingParents] = useState(false);
    const [selectedFather, setSelectedFather] = useState<number | null>(
        animal.father_id || null,
    );
    const [selectedMother, setSelectedMother] = useState<number | null>(
        animal.mother_id || null,
    );

    const fetchGenealogyData = useCallback(async () => {
        setLoading(true);
        try {
            const [, parentsRes, childrenRes] = await Promise.all([
                fetch(`/api/genealogy/${animal.uuid}/tree`),
                fetch(`/api/genealogy/${animal.uuid}/parents`),
                fetch(`/api/genealogy/${animal.uuid}/children`),
            ]);

            if (parentsRes.ok) setParents(await parentsRes.json());
            if (childrenRes.ok) setChildren(await childrenRes.json());
        } catch (error) {
            console.error('Error fetching genealogy data:', error);
        } finally {
            setLoading(false);
        }
    }, [animal.uuid]);

    useEffect(() => {
        fetchGenealogyData();
    }, [fetchGenealogyData]);

    const handleUpdateParents = async () => {
        try {
            const response = await fetch(
                `/api/genealogy/${animal.uuid}/relations`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token':
                            document.querySelector<HTMLMetaElement>(
                                'meta[name="csrf-token"]',
                            )?.content || '',
                    },
                    body: JSON.stringify({
                        father_id: selectedFather,
                        mother_id: selectedMother,
                    }),
                },
            );

            if (response.ok) {
                setEditingParents(false);
                fetchGenealogyData();
            }
        } catch (error) {
            console.error('Error updating parents:', error);
        }
    };

    if (loading) {
        return (
            <AppLayout>
                <Head title={`Genealogy - ${animal.ear_number}`} />
                <div className="flex h-screen items-center justify-center">
                    <Loader className="h-8 w-8 animate-spin text-foreground" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('nav.genealogy') || 'Genealogy',
                    href: '/genealogy',
                },
                { title: animal.ear_number, href: `/genealogy/${animal.id}` },
            ]}
        >
            <Head title={`Genealogy - ${animal.ear_number}`} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Animal Info */}
                <div className="rounded-lg border border-border bg-background p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-foreground">
                                {animal.ear_number}
                            </h1>
                            <p className="mt-1 text-muted-foreground">
                                {animal.sex === 'M'
                                    ? t('animals.male')
                                    : t('animals.female')}
                            </p>
                        </div>
                        <Badge>{animal.status}</Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                {t('genealogy.birth_date')}
                            </p>
                            <p className="font-semibold text-foreground">
                                {new Date(animal.birth_date).toLocaleDateString(
                                    'es-ES',
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                {t('genealogy.birth_weight')}
                            </p>
                            <p className="font-semibold text-foreground">
                                {animal.birth_weight} kg
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                {t('genealogy.current_weight')}
                            </p>
                            <p className="font-semibold text-foreground">
                                {animal.current_weight || 'N/A'} kg
                            </p>
                        </div>
                    </div>
                </div>

                {/* Genealogy Tree */}
                <div className="space-y-6">
                    {/* Parents Section */}
                    <div className="rounded-lg border border-border bg-background p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-foreground">
                                {t('genealogy.parents')}
                            </h2>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingParents(true)}
                            >
                                <Edit2 className="mr-2 h-4 w-4" />
                                {t('genealogy.edit_parents')}
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Father */}
                            <div className="rounded-lg border border-border p-4">
                                <p className="mb-2 text-sm text-muted-foreground">
                                    {t('genealogy.father')}
                                </p>
                                {parents?.father ? (
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            {parents.father.ear_number}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {t('genealogy.born')}{' '}
                                            {new Date(
                                                parents.father.birth_date,
                                            ).toLocaleDateString('es-ES')}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        {t('genealogy.no_father_registered')}
                                    </p>
                                )}
                            </div>

                            {/* Mother */}
                            <div className="rounded-lg border border-border p-4">
                                <p className="mb-2 text-sm text-muted-foreground">
                                    {t('genealogy.mother')}
                                </p>
                                {parents?.mother ? (
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            {parents.mother.ear_number}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {t('genealogy.born')}{' '}
                                            {new Date(
                                                parents.mother.birth_date,
                                            ).toLocaleDateString('es-ES')}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        {t('genealogy.no_mother_registered')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Children Section */}
                    <div className="rounded-lg border border-border bg-background p-6">
                        <h2 className="mb-4 text-xl font-semibold text-foreground">
                            {t('genealogy.children')} ({children.length})
                        </h2>

                        {children.length > 0 ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {children.map((child) => (
                                    <div
                                        key={child.id}
                                        className="rounded-lg border border-border p-4 transition-colors hover:bg-muted"
                                    >
                                        <p className="font-semibold text-foreground">
                                            {child.ear_number}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {child.sex === 'M' ? 'M' : 'F'}{' '}
                                            {new Date(
                                                child.birth_date,
                                            ).toLocaleDateString('es-ES')}
                                        </p>
                                        <Badge
                                            variant="secondary"
                                            className="mt-2"
                                        >
                                            {child.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground italic">
                                {t('genealogy.no_children_registered')}
                            </p>
                        )}
                    </div>
                </div>

                {/* Edit Parents Dialog */}
                <Dialog open={editingParents} onOpenChange={setEditingParents}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {t('genealogy.edit_parents')}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-foreground">
                                    {t('genealogy.father')}
                                </label>
                                <select
                                    value={selectedFather || ''}
                                    onChange={(e) =>
                                        setSelectedFather(
                                            e.target.value
                                                ? Number(e.target.value)
                                                : null,
                                        )
                                    }
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">
                                        {t('genealogy.select_father')}
                                    </option>
                                    {availableAnimals.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.ear_number}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-foreground">
                                    {t('genealogy.mother')}
                                </label>
                                <select
                                    value={selectedMother || ''}
                                    onChange={(e) =>
                                        setSelectedMother(
                                            e.target.value
                                                ? Number(e.target.value)
                                                : null,
                                        )
                                    }
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">
                                        {t('genealogy.select_mother')}
                                    </option>
                                    {availableAnimals.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.ear_number}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleUpdateParents}
                                    className="flex-1"
                                >
                                    {t('genealogy.save')}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setEditingParents(false)}
                                    className="flex-1"
                                >
                                    {t('genealogy.cancel')}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
