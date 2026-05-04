import { Head, Link, router } from '@inertiajs/react';
import {
    Plus,
    Search,
    X,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Trash2,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import AddFeedRecordModal from '@/components/add-feed-record-modal';
import EditFeedRecordModal from '@/components/edit-feed-record-modal';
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

interface FeedRecordsData {
    id: number;
    animal_id: number;
    animal: {
        id: number;
        uuid: string;
        ear_number: string;
        sex: 'M' | 'F';
    };
    record_date: string;
    feed_type: string;
    quantity_kg: number;
    cost: number;
}

interface Animal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: 'M' | 'F';
}

interface Props {
    feedRecords: {
        data: FeedRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals: Animal[];
}

const formatNumber = (value: number | string, decimals = 0): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export default function FeedRecordsIndex({ feedRecords, animals }: Props) {
    const { t } = useTranslation();
    const { addToast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [openModal, setOpenModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedRecord, setSelectedRecord] =
        useState<FeedRecordsData | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'alpha'>('asc');
    const [sexFilter, setSexFilter] = useState<'all' | 'M' | 'F'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const itemsPerPage = 12;

    const filteredRecords = useMemo(() => {
        let result = feedRecords.data.filter(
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
    }, [feedRecords.data, searchTerm, sortOrder, sexFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const handleDelete = async (id: number) => {
        setIsDeleting(true);
        router.delete(route('feed-records.destroy', id), {
            onSuccess: () => {
                addToast({
                    message: t('feed.delete_success'),
                    type: 'success',
                });
                setDeleteId(null);
            },
            onError: (error: Record<string, string | string[]>) => {
                addToast({
                    message: (error.error as string) || t('feed.delete_error'),
                    type: 'error',
                });
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    const totalCost = filteredRecords.reduce(
        (sum, record) => sum + Number(record.cost),
        0,
    );
    const totalQuantity = filteredRecords.reduce(
        (sum, record) => sum + Number(record.quantity_kg),
        0,
    );

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('nav.feed_tracking'), href: '/feed-records' },
            ]}
        >
            <Head title={t('nav.feed_tracking')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('nav.feed_tracking')}
                    </h1>
                    <div className="flex gap-2">
                        <Button
                            onClick={() => setOpenModal(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            {t('feed.add_feed_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">
                                ← {t('feed.back_to_animals')}
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            {t('feed.total_records')}
                        </p>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            {filteredRecords.length}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            {t('feed.total_feed')}
                        </p>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            {formatNumber(totalQuantity)}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                            {t('feed.total_cost')}
                        </p>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            ${formatNumber(totalCost, 2)}
                        </p>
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
                                        {t('feed.animal_sex')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('feed.record_date')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('feed.feed_type')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('feed.quantity')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('feed.cost')}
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
                                                    ? t('feed.male')
                                                    : t('feed.female')}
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
                                            <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {record.feed_type}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-medium whitespace-nowrap text-foreground">
                                                {Number(
                                                    record.quantity_kg,
                                                ).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap text-muted-foreground">
                                                $
                                                {Number(
                                                    record.cost,
                                                ).toLocaleString('es-ES', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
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
                                                                'feed.view_animal',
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
                                            colSpan={7}
                                            className="px-4 py-8 text-center text-xs text-muted-foreground"
                                        >
                                            {t('feed.no_records')}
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

                {/* Add Feed Record Modal */}
                <AddFeedRecordModal
                    open={openModal}
                    onOpenChange={setOpenModal}
                    animals={animals}
                />

                {/* Edit Feed Record Modal */}
                <EditFeedRecordModal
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
                                registro de alimentación? Esta acción no se
                                puede deshacer.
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
