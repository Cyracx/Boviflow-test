import { Head, Link, router } from '@inertiajs/react';
import {
    Baby,
    Plus,
    Search,
    X,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Trash2,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import AddReproductiveRecordModal from '@/components/add-reproductive-record-modal';
import EditReproductiveRecordModal from '@/components/edit-reproductive-record-modal';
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

interface ReproductiveRecordsData {
    id: number;
    animal_id: number;
    animal: {
        id: number;
        uuid: string;
        ear_number: string;
        sex: 'M' | 'F';
    };
    mating_date: string | null;
    insemination_date: string | null;
    calving_date: string | null;
    notes: string | null;
}

interface Animal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: 'M' | 'F';
}

interface Props {
    reproductiveRecords: {
        data: ReproductiveRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals: Animal[];
}

const getReproductiveStatus = (
    record: ReproductiveRecordsData,
    t: (key: string) => string,
): {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
} => {
    if (record.calving_date) {
        return { label: t('reproductive.status_calved'), variant: 'secondary' };
    }
    if (record.insemination_date) {
        return {
            label: t('reproductive.status_inseminated'),
            variant: 'secondary',
        };
    }
    if (record.mating_date) {
        return { label: t('reproductive.status_mated'), variant: 'default' };
    }
    return { label: t('reproductive.status_no_record'), variant: 'outline' };
};

export default function ReproductiveRecordsIndex({
    reproductiveRecords,
    animals,
}: Props) {
    const { t } = useTranslation();
    const { toast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [openModal, setOpenModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedRecord, setSelectedRecord] =
        useState<ReproductiveRecordsData | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'alpha'>('asc');
    const [sexFilter, setSexFilter] = useState<'all' | 'M' | 'F'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    const filteredRecords = useMemo(() => {
        let result = reproductiveRecords.data.filter(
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
    }, [reproductiveRecords.data, searchTerm, sortOrder, sexFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const handleDelete = async (id: number) => {
        setIsDeleting(true);
        router.delete(route('reproductive-records.destroy', id), {
            onSuccess: () => {
                toast({
                    title: 'Éxito',
                    description:
                        'Registro reproductivo eliminado correctamente',
                });
                setDeleteId(null);
            },
            onError: (error) => {
                toast({
                    title: 'Error',
                    description:
                        error.error || 'No se pudo eliminar el registro',
                    variant: 'destructive',
                });
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('reproductive.title'),
                    href: '/reproductive-records',
                },
            ]}
        >
            <Head title={t('reproductive.title')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <h1 className="flex items-center gap-2 text-3xl font-bold text-foreground">
                        <Baby className="h-8 w-8" />
                        {t('reproductive.title')}
                    </h1>
                    <div className="flex gap-2">
                        <Button
                            onClick={() => setOpenModal(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            {t('reproductive.add_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">
                                ← {t('reproductive.back_to_animals')}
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
                            <option value="asc">Menor a Mayor</option>
                            <option value="desc">Mayor a Menor</option>
                            <option value="alpha">Alfabético</option>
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
                            <option value="all">Todos</option>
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
                                        {t('reproductive.table_id')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('reproductive.table_sex')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('reproductive.table_mating_date')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t(
                                            'reproductive.table_insemination_date',
                                        )}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('reproductive.table_calving_date')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('reproductive.table_status')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('common.notes')}
                                    </th>
                                    <th className="px-4 py-2">
                                        {t('animals.actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {paginatedRecords &&
                                paginatedRecords.length > 0 ? (
                                    paginatedRecords.map((record) => {
                                        const status = getReproductiveStatus(
                                            record,
                                            t,
                                        );
                                        return (
                                            <tr
                                                key={record.id}
                                                className="transition-colors hover:bg-muted/50"
                                            >
                                                <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap text-foreground">
                                                    {record.animal.ear_number}
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                    {record.animal.sex === 'M'
                                                        ? t('reproductive.male')
                                                        : t(
                                                              'reproductive.female',
                                                          )}
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                    {record.mating_date
                                                        ? new Date(
                                                              record.mating_date,
                                                          ).toLocaleDateString(
                                                              document
                                                                  .documentElement
                                                                  .lang ||
                                                                  'en-US',
                                                              {
                                                                  year: 'numeric',
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          )
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                    {record.insemination_date
                                                        ? new Date(
                                                              record.insemination_date,
                                                          ).toLocaleDateString(
                                                              document
                                                                  .documentElement
                                                                  .lang ||
                                                                  'en-US',
                                                              {
                                                                  year: 'numeric',
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          )
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                    {record.calving_date
                                                        ? new Date(
                                                              record.calving_date,
                                                          ).toLocaleDateString(
                                                              document
                                                                  .documentElement
                                                                  .lang ||
                                                                  'en-US',
                                                              {
                                                                  year: 'numeric',
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          )
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <Badge
                                                        variant={status.variant}
                                                    >
                                                        {status.label}
                                                    </Badge>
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
                                                                    'reproductive.view_details',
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
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-6 py-12 text-center text-sm text-muted-foreground"
                                        >
                                            {t('reproductive.no_records')}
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

                {/* Add Reproductive Record Modal */}
                <AddReproductiveRecordModal
                    open={openModal}
                    onOpenChange={setOpenModal}
                    animals={animals}
                />

                {/* Edit Reproductive Record Modal */}
                <EditReproductiveRecordModal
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
                                registro reproductivo? Esta acción no se puede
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
