import { Head, Link, router } from '@inertiajs/react';
import {
    Syringe,
    Bug,
    Pill,
    Heart,
    Plus,
    Search,
    X,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Trash2,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import AddHealthRecordModal from '@/components/add-health-record-modal';
import EditHealthRecordModal from '@/components/edit-health-record-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface HealthRecordsData {
    id: number;
    animal_id: number;
    animal: {
        id: number;
        uuid: string;
        ear_number: string;
        sex: 'M' | 'F';
    };
    record_date: string;
    type: 'vaccine' | 'dewormer' | 'vitamin' | 'treatment';
    medication_name: string;
    next_dose_date: string | null;
    cost: number;
    notes: string | null;
}

interface Animal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: 'M' | 'F';
}

interface Props {
    healthRecords: {
        data: HealthRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals: Animal[];
}

const getTypeLabels = (
    t: (key: string) => string,
): Record<string, { label: string; icon: React.ReactNode }> => ({
    vaccine: {
        label: t('health.vaccine'),
        icon: <Syringe className="h-4 w-4" />,
    },
    dewormer: {
        label: t('health.dewormer'),
        icon: <Bug className="h-4 w-4" />,
    },
    vitamin: { label: t('health.vitamin'), icon: <Pill className="h-4 w-4" /> },
    treatment: {
        label: t('health.treatment'),
        icon: <Heart className="h-4 w-4" />,
    },
});

const getBadgeVariant = (
    type: string,
): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (type) {
        case 'vaccine':
            return 'default';
        case 'treatment':
            return 'destructive';
        default:
            return 'secondary';
    }
};

const formatNumber = (value: number | string, decimals = 0): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export default function HealthRecordsIndex({ healthRecords, animals }: Props) {
    const { t } = useTranslation();
    const { addToast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const typeLabels = getTypeLabels(t);
    const [openModal, setOpenModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedRecord, setSelectedRecord] =
        useState<HealthRecordsData | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'alpha'>('asc');
    const [sexFilter, setSexFilter] = useState<'all' | 'M' | 'F'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const itemsPerPage = 12;

    const filteredRecords = useMemo(() => {
        let result = healthRecords.data.filter(
            (record) => record && record.animal,
        );

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter((record) =>
                record.animal?.ear_number.toLowerCase().includes(term),
            );
        }

        if (sexFilter !== 'all') {
            result = result.filter(
                (record) => record.animal?.sex === sexFilter,
            );
        }

        const sorted = [...result];
        switch (sortOrder) {
            case 'asc':
                sorted.sort(
                    (a, b) =>
                        Number(a?.animal?.ear_number || 0) -
                        Number(b?.animal?.ear_number || 0),
                );
                break;
            case 'desc':
                sorted.sort(
                    (a, b) =>
                        Number(b?.animal?.ear_number || 0) -
                        Number(a?.animal?.ear_number || 0),
                );
                break;
            case 'alpha':
                sorted.sort((a, b) => {
                    const aNum = a?.animal?.ear_number || '';
                    const bNum = b?.animal?.ear_number || '';
                    return aNum.localeCompare(bNum);
                });
                break;
        }

        return sorted;
    }, [healthRecords.data, searchTerm, sortOrder, sexFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const handleDelete = async (id: number) => {
        setIsDeleting(true);
        router.delete(route('health-records.destroy', id), {
            onSuccess: () => {
                addToast({
                    message: t('health.delete_success'),
                    type: 'success',
                });
                setDeleteId(null);
                setTimeout(() => router.reload(), 300);
            },
            onError: (error: Record<string, string | string[]>) => {
                addToast({
                    message:
                        (error.error as string) || t('health.delete_error'),
                    type: 'error',
                });
                setIsDeleting(false);
            },
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('nav.health_records'), href: '/health-records' },
            ]}
        >
            <Head title={t('nav.health_records')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <h1 className="flex items-center gap-2 text-3xl font-bold text-foreground">
                        <Heart className="h-8 w-8" />
                        {t('nav.health_records')}
                    </h1>
                    <div className="flex gap-2">
                        <Button
                            onClick={() => setOpenModal(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            {t('health.add_health_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">
                                ← {t('health.back_to_animals')}
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Search Bar, Sort and Sex Filter */}
                <div className="space-y-4">
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder={
                                    t('animals.search') || 'Search by ID...'
                                }
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full rounded-lg border border-input bg-background py-2 pr-10 pl-10 text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setCurrentPage(1);
                                    }}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        {/* Sort Selector */}
                        <select
                            value={sortOrder}
                            onChange={(e) => {
                                setSortOrder(
                                    e.target.value as 'asc' | 'desc' | 'alpha',
                                );
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="asc">
                                {t('common.sort_ascending')}
                            </option>
                            <option value="desc">
                                {t('common.sort_descending')}
                            </option>
                            <option value="alpha">
                                {t('common.sort_alphabetical')}
                            </option>
                        </select>

                        {/* Sex Filter Selector */}
                        <select
                            value={sexFilter}
                            onChange={(e) => {
                                setSexFilter(
                                    e.target.value as 'all' | 'M' | 'F',
                                );
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="all">
                                {t('common.filter_all')}
                            </option>
                            <option value="M">Macho</option>
                            <option value="F">Hembra</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-xs font-semibold">
                                    <th className="px-4 py-2">
                                        {t('animals.arete')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.animal_sex')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.record_date')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.type')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.medication')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.next_dose')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.cost')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('health.notes')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('animals.actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {paginatedRecords &&
                                paginatedRecords.length > 0 ? (
                                    paginatedRecords.map((record) => (
                                        <tr
                                            key={record.id}
                                            className="transition-colors hover:bg-muted/50"
                                        >
                                            <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap text-foreground">
                                                {record.animal.ear_number}
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {record.animal.sex === 'M'
                                                    ? t('health.male')
                                                    : t('health.female')}
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {new Date(
                                                    record.record_date,
                                                ).toLocaleDateString(
                                                    document.documentElement
                                                        .lang || 'en-US',
                                                    {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric',
                                                    },
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <Badge
                                                    variant={getBadgeVariant(
                                                        record.type,
                                                    )}
                                                >
                                                    {
                                                        typeLabels[record.type]
                                                            .label
                                                    }
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {record.medication_name}
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {record.next_dose_date
                                                    ? new Date(
                                                          record.next_dose_date,
                                                      ).toLocaleDateString(
                                                          document
                                                              .documentElement
                                                              .lang || 'en-US',
                                                          {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          },
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap text-muted-foreground">
                                                ${formatNumber(record.cost, 2)}
                                            </td>
                                            <td className="max-w-xs truncate px-4 py-3 text-xs text-muted-foreground">
                                                {record.notes || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap">
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedRecord(
                                                                record,
                                                            );
                                                            setOpenEditModal(
                                                                true,
                                                            );
                                                        }}
                                                    >
                                                        <Edit2 className="mr-1 h-3 w-3" />
                                                        {t('buttons.edit')}
                                                    </Button>
                                                    <Link
                                                        href={`/animals/${record.animal.uuid}`}
                                                    >
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                        >
                                                            {t(
                                                                'health.view_animal',
                                                            )}
                                                        </Button>
                                                    </Link>
                                                    {isAdmin && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                setDeleteId(
                                                                    record.id,
                                                                )
                                                            }
                                                            className="text-red-600 hover:text-red-700"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-6 py-12 text-center text-sm text-muted-foreground"
                                        >
                                            {t('health.no_records')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {filteredRecords.length > itemsPerPage && (
                    <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/50 px-4 py-3">
                        <p className="text-sm text-muted-foreground">
                            Mostrando{' '}
                            <span className="font-semibold">
                                {(currentPage - 1) * itemsPerPage + 1}
                            </span>{' '}
                            a{' '}
                            <span className="font-semibold">
                                {Math.min(
                                    currentPage * itemsPerPage,
                                    filteredRecords.length,
                                )}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold">
                                {filteredRecords.length}
                            </span>{' '}
                            registros
                        </p>
                        <div className="flex gap-2">
                            <Button
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.max(prev - 1, 1),
                                    )
                                }
                                disabled={currentPage === 1}
                                variant="outline"
                                size="sm"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(prev + 1, totalPages),
                                    )
                                }
                                disabled={currentPage === totalPages}
                                variant="outline"
                                size="sm"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Add Health Record Modal */}
                <AddHealthRecordModal
                    open={openModal}
                    onOpenChange={setOpenModal}
                    animals={animals}
                />

                {/* Edit Health Record Modal */}
                <EditHealthRecordModal
                    open={openEditModal}
                    onOpenChange={setOpenEditModal}
                    record={selectedRecord}
                />

                {/* Delete Confirmation Dialog */}
                <Dialog
                    open={deleteId !== null}
                    onOpenChange={() => setDeleteId(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirmar eliminación</DialogTitle>
                            <DialogDescription>
                                ¿Estás seguro de que deseas eliminar este
                                registro de salud? Esta acción no se puede
                                deshacer.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setDeleteId(null)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() =>
                                    deleteId && handleDelete(deleteId)
                                }
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Eliminando...' : 'Eliminar'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
