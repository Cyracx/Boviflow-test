import { Head, Link } from '@inertiajs/react';
import {
    Download,
    Upload,
    ChevronLeft,
    ChevronRight,
    QrCode,
    Baby,
    Search,
    X,
    Edit2,
    Trash2,
} from 'lucide-react';
import { useState, useMemo } from 'react';
import AnimalImportDialog from '@/components/animal-import-dialog';
import CreateAnimalModal from '@/components/create-animal-modal';
import EditAnimalModal from '@/components/edit-animal-modal';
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
import type { Animal } from '@/types/animal';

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

interface PaginatedAnimals {
    data: Animal[];
    links: PaginationLink[];
    meta: PaginationMeta;
}

interface Props {
    animals: PaginatedAnimals;
}

export default function Index({ animals }: Props) {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [openImportDialog, setOpenImportDialog] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
    const [downloadingExcel, setDownloadingExcel] = useState(false);
    const [downloadingQR, setDownloadingQR] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deleteAnimalId, setDeleteAnimalId] = useState<string | null>(null);
    const [deleteAnimalName, setDeleteAnimalName] = useState<string>('');
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'alpha'>('asc');
    const [sexFilter, setSexFilter] = useState<'all' | 'M' | 'F'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;
    const { t } = useTranslation();
    const { addToast } = useToast();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const filteredAnimals = useMemo(() => {
        let result = animals.data.filter(
            (animal) => animal && animal.ear_number,
        );

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter(
                (animal) =>
                    animal.ear_number.toLowerCase().includes(term) ||
                    (animal.status?.toLowerCase() || '').includes(term),
            );
        }

        if (sexFilter !== 'all') {
            result = result.filter((animal) => animal.sex === sexFilter);
        }

        if (sortOrder === 'asc') {
            result = result.sort((a, b) => {
                const aNum = parseInt(a?.ear_number) || 0;
                const bNum = parseInt(b?.ear_number) || 0;
                return aNum - bNum;
            });
        } else if (sortOrder === 'desc') {
            result = result.sort((a, b) => {
                const aNum = parseInt(a?.ear_number) || 0;
                const bNum = parseInt(b?.ear_number) || 0;
                return bNum - aNum;
            });
        } else if (sortOrder === 'alpha') {
            result = result.sort((a, b) => {
                const aNum = a?.ear_number || '';
                const bNum = b?.ear_number || '';
                return aNum.localeCompare(bNum);
            });
        }

        return result;
    }, [animals.data, searchTerm, sexFilter, sortOrder]);

    const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);
    const paginatedAnimals = filteredAnimals.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const handleExcelDownload = async () => {
        setDownloadingExcel(true);
        try {
            const response = await fetch('/animals/export');
            if (!response.ok) throw new Error('Download failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `animales_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
            addToast({
                message: t('animals.download_error'),
                type: 'error',
            });
        } finally {
            setDownloadingExcel(false);
        }
    };

    const handleQrDownload = async (
        animalUuid: string,
        animalId: number,
        earNumber: string,
    ) => {
        setDownloadingQR(animalId);
        try {
            const response = await fetch(`/animals/${animalUuid}/qrcode`);
            if (!response.ok) throw new Error('Download failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `qr-${earNumber}.png`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('QR download error:', error);
            addToast({
                message:
                    t('animals.qr_download_error') ||
                    'Error descargando código QR',
                type: 'error',
            });
        } finally {
            setDownloadingQR(null);
        }
    };

    const openDeleteConfirm = (animalUuid: string, earNumber: string) => {
        setDeleteAnimalId(animalUuid);
        setDeleteAnimalName(earNumber);
    };

    const handleDelete = async () => {
        if (!deleteAnimalId) return;

        setIsConfirmingDelete(true);
        setDeletingId(deleteAnimalId);
        try {
            const response = await fetch(`/animals/${deleteAnimalId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            if (!response.ok) {
                throw new Error('Delete failed');
            }

            addToast({
                message:
                    t('animals.delete_success') ||
                    'Animal eliminado exitosamente',
                type: 'success',
            });

            setTimeout(() => {
                window.location.reload();
            }, 300);
        } catch (error) {
            console.error('Delete error:', error);
            addToast({
                message:
                    t('animals.delete_error') || 'Error al eliminar el animal',
                type: 'error',
            });
        } finally {
            setDeletingId(null);
            setDeleteAnimalId(null);
            setIsConfirmingDelete(false);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[{ title: t('animals.title'), href: '/animals' }]}
        >
            <Head title={t('animals.title')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header with Button */}
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('animals.title')}
                    </h1>
                    <div className="flex gap-2">
                        <Button
                            onClick={() => setOpenImportDialog(true)}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            <Upload className="h-4 w-4" />
                            {t('animals.import')}
                        </Button>
                        <Button
                            onClick={handleExcelDownload}
                            disabled={downloadingExcel}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            <Download className="h-4 w-4" />
                            {downloadingExcel
                                ? t('common.loading')
                                : t('animals.export')}
                        </Button>
                        <Button onClick={() => setOpenCreateModal(true)}>
                            {t('animals.add_new')}
                        </Button>
                    </div>
                </div>

                {/* Livestock Inventory Table */}
                <div className="space-y-4">
                    {/* Search Bar and Filters */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder={
                                    t('animals.search') ||
                                    'Search by ID or status...'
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

                        {/* Sex Filter */}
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
                            <option value="M">{t('animals.male')}</option>
                            <option value="F">{t('animals.female')}</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg border border-border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-xs font-semibold">
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.arete')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.age')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.corral')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.sex')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.birth_date')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.birth_wt')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.weaning_age')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.one_yr_wt')}
                                    </th>
                                    <th className="px-12 py-2 text-xs whitespace-nowrap">
                                        {t('animals.current')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.daily_gain')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.mating')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.insemination')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.calving')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.investment')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.status')}
                                    </th>
                                    <th className="px-5 py-2 text-xs whitespace-nowrap">
                                        {t('animals.actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {paginatedAnimals &&
                                paginatedAnimals.length > 0 ? (
                                    paginatedAnimals.map((animal) => (
                                        <tr
                                            key={animal.id}
                                            className="transition-colors hover:bg-muted/50"
                                        >
                                            <td className="px-5 py-3 text-xs font-medium whitespace-nowrap">
                                                {animal.ear_number}
                                            </td>
                                            <td className="px-5 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {animal.formatted_age || '—'}
                                            </td>
                                            <td className="px-8 py-3 text-xs">
                                                {animal.current_corral ? (
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="font-medium">
                                                            {
                                                                animal
                                                                    .current_corral
                                                                    .name
                                                            }
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {animal
                                                                .current_corral
                                                                .location ||
                                                                'N/A'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        {t('animals.no_corral')}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {animal.sex === 'M' ? 'M' : 'F'}
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground">
                                                {new Date(
                                                    animal.birth_date,
                                                ).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-5 py-3 text-xs font-medium">
                                                {animal.birth_weight_formatted ||
                                                    '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground">
                                                {animal.weaning_age_days_formatted ||
                                                    '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground">
                                                {animal.one_year_weight_formatted ||
                                                    '—'}
                                            </td>
                                            <td className="px-12 py-3 text-xs font-medium">
                                                {animal.current_weight_formatted ||
                                                    '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground">
                                                {animal.daily_weight_gain_formatted ||
                                                    '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {animal.mating_date
                                                    ? new Date(
                                                          animal.mating_date,
                                                      ).toLocaleDateString(
                                                          'en-US',
                                                          {
                                                              month: 'short',
                                                              day: 'numeric',
                                                          },
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {animal.insemination_date
                                                    ? new Date(
                                                          animal.insemination_date,
                                                      ).toLocaleDateString(
                                                          'en-US',
                                                          {
                                                              month: 'short',
                                                              day: 'numeric',
                                                          },
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                {animal.calving_date
                                                    ? new Date(
                                                          animal.calving_date,
                                                      ).toLocaleDateString(
                                                          'en-US',
                                                          {
                                                              month: 'short',
                                                              day: 'numeric',
                                                          },
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground">
                                                {animal.total_cost_formatted ||
                                                    '—'}
                                            </td>
                                            <td className="px-5 py-3 text-xs">
                                                <div className="flex gap-1">
                                                    {animal.status ===
                                                        'active' && (
                                                        <Badge>
                                                            {t(
                                                                'animals.active',
                                                            )}
                                                        </Badge>
                                                    )}
                                                    {animal.status ===
                                                        'sold' && (
                                                        <Badge variant="secondary">
                                                            {t('animals.sold')}
                                                        </Badge>
                                                    )}
                                                    {animal.status ===
                                                        'deceased' && (
                                                        <Badge variant="destructive">
                                                            {t(
                                                                'animals.deceased',
                                                            )}
                                                        </Badge>
                                                    )}
                                                    {animal.is_pregnant && (
                                                        <Badge
                                                            variant="outline"
                                                            className="flex items-center gap-1 border-amber-200 bg-amber-50 text-amber-700"
                                                        >
                                                            <Baby className="h-3 w-3" />
                                                            {t(
                                                                'animals.pregnancy',
                                                            )}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3 text-xs">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedAnimal(
                                                                animal,
                                                            );
                                                            setOpenEditModal(
                                                                true,
                                                            );
                                                        }}
                                                        className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-xs hover:bg-muted"
                                                        title={t(
                                                            'animals.edit',
                                                        )}
                                                    >
                                                        <Edit2 className="h-3 w-3" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleQrDownload(
                                                                animal.uuid!,
                                                                animal.id,
                                                                animal.ear_number,
                                                            )
                                                        }
                                                        disabled={
                                                            downloadingQR ===
                                                            animal.id
                                                        }
                                                        className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-xs hover:bg-muted disabled:opacity-50"
                                                        title={t(
                                                            'animals.download_qr',
                                                        )}
                                                    >
                                                        <QrCode className="h-3 w-3" />
                                                    </button>
                                                    {isAdmin && (
                                                        <button
                                                            onClick={() =>
                                                                openDeleteConfirm(
                                                                    animal.uuid!,
                                                                    animal.ear_number,
                                                                )
                                                            }
                                                            disabled={
                                                                deletingId ===
                                                                animal.uuid
                                                            }
                                                            className="inline-flex items-center gap-1 rounded border border-destructive bg-destructive/10 px-2 py-1 text-xs text-destructive hover:bg-destructive/20 disabled:opacity-50"
                                                            title={t(
                                                                'common.delete',
                                                            )}
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    )}
                                                    <Link
                                                        href={`/animals/${animal.uuid}`}
                                                    >
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                        >
                                                            {t(
                                                                'animals.details',
                                                            )}
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={14}
                                            className="px-6 py-8 text-center"
                                        >
                                            <p className="text-muted-foreground">
                                                {searchTerm ? (
                                                    <>
                                                        {t(
                                                            'animals.no_animals_found',
                                                        )}
                                                        matching "{searchTerm}"
                                                    </>
                                                ) : (
                                                    t(
                                                        'animals_extra.no_animals_yet',
                                                    )
                                                )}
                                            </p>
                                            {!searchTerm && (
                                                <button
                                                    onClick={() =>
                                                        setOpenCreateModal(true)
                                                    }
                                                    className="mt-2 font-medium text-muted-foreground hover:text-foreground"
                                                >
                                                    {t(
                                                        'animals_extra.add_first_animal',
                                                    )}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {filteredAnimals.length > itemsPerPage && (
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
                                    filteredAnimals.length,
                                )}
                            </span>{' '}
                            de{' '}
                            <span className="font-semibold">
                                {filteredAnimals.length}
                            </span>{' '}
                            animales
                        </p>

                        <div className="flex gap-2">
                            <Button
                                onClick={() =>
                                    setCurrentPage(Math.max(1, currentPage - 1))
                                }
                                disabled={currentPage === 1}
                                variant="outline"
                                size="sm"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                onClick={() =>
                                    setCurrentPage(
                                        Math.min(totalPages, currentPage + 1),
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
            </div>

            <CreateAnimalModal
                open={openCreateModal}
                onOpenChange={setOpenCreateModal}
            />
            <EditAnimalModal
                open={openEditModal}
                onOpenChange={setOpenEditModal}
                animal={selectedAnimal}
            />
            <AnimalImportDialog
                isOpen={openImportDialog}
                onClose={() => setOpenImportDialog(false)}
                onSuccess={() => window.location.reload()}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteAnimalId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteAnimalId(null);
                        setDeleteAnimalName('');
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('common.confirm_delete')}</DialogTitle>
                        <DialogDescription>
                            ¿Estás seguro de que deseas eliminar el animal
                            <strong className="ml-1">{deleteAnimalName}</strong>
                            ? Esta acción no se puede deshacer.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setDeleteAnimalId(null);
                                setDeleteAnimalName('');
                            }}
                        >
                            {t('buttons.cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isConfirmingDelete}
                        >
                            {isConfirmingDelete
                                ? t('common.deleting')
                                : t('common.delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
