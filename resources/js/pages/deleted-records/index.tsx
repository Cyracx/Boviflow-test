import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface DeletedRecord {
    id: number;
    uuid?: string;
    ear_number?: string;
    species_id?: number;
    deleted_at: string;
    deleted_by?: number;
    deletedByUser?: { id: number; name: string };
    status?: string;
    animal_id?: number;
    animal?: { id: number; ear_number: string };
    type?: string;
    record_date?: string;
    feed_type?: string;
    quantity_kg?: number;
    cost?: number;
    medication_name?: string;
}

interface Stats {
    animals: number;
    health_records: number;
    feed_records: number;
    reproductive_records: number;
}

interface Props {
    stats: Stats;
    deletedAnimals: DeletedRecord[];
    deletedHealthRecords: DeletedRecord[];
    deletedFeedRecords: DeletedRecord[];
}

export default function DeletedRecordsIndex({
    stats,
    deletedAnimals,
    deletedHealthRecords,
    deletedFeedRecords,
}: Props) {
    const { t } = useTranslation();
    const { addToast } = useToast();

    const [activeTab, setActiveTab] = useState<'animals' | 'health' | 'feed'>(
        'animals',
    );
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState<{
        type: string;
        id: number;
        name: string;
    } | null>(null);
    const [processing, setProcessing] = useState(false);

    const getDisplayName = (record: DeletedRecord, type: string): string => {
        if (type === 'animals') {
            return `${t('animals.animal')} ${record.ear_number}`;
        } else if (type === 'health') {
            return `${t('deleted_records.health_record')} - ${record.animal?.ear_number || t('common.unknown')} (${record.medication_name})`;
        } else if (type === 'feed') {
            return `${t('deleted_records.feed_record')} - ${record.animal?.ear_number || t('common.unknown')} (${record.feed_type})`;
        }
        return `${t('common.record')} #${record.id}`;
    };

    const handleRestore = (record: DeletedRecord, type: string) => {
        setProcessing(true);
        axios
            .post(route('deleted-records.restore'), {
                type,
                id: record.id,
            })
            .then(() => {
                addToast({
                    message: t('deleted_records.restored_success'),
                    type: 'success',
                });
                setTimeout(() => router.reload(), 300);
            })
            .catch(() => {
                addToast({
                    message: t('common.error'),
                    type: 'error',
                });
                setProcessing(false);
            });
    };

    const handleDelete = (record: DeletedRecord, type: string) => {
        setRecordToDelete({
            type,
            id: record.id,
            name: getDisplayName(record, type),
        });
        setShowConfirmDelete(true);
    };

    const confirmDelete = () => {
        if (!recordToDelete) return;

        setProcessing(true);
        axios
            .post(route('deleted-records.force-delete'), {
                type: recordToDelete.type,
                id: recordToDelete.id,
            })
            .then(() => {
                addToast({
                    message: t('deleted_records.permanently_deleted'),
                    type: 'success',
                });
                setShowConfirmDelete(false);
                setRecordToDelete(null);
                setTimeout(() => router.reload(), 300);
            })
            .catch(() => {
                addToast({
                    message: t('common.error'),
                    type: 'error',
                });
                setProcessing(false);
            });
    };

    const toggleSelectAll = (ids: number[]) => {
        if (selectedIds.length === ids.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(ids);
        }
    };

    const toggleSelect = (id: number) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter((sid) => sid !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const handleRestoreMultiple = (type: string) => {
        if (selectedIds.length === 0) return;

        setProcessing(true);
        axios
            .post(route('deleted-records.restore-multiple'), {
                type,
                ids: selectedIds,
            })
            .then(() => {
                addToast({
                    message: t('deleted_records.multiple_restored', {
                        count: selectedIds.length,
                    }),
                    type: 'success',
                });
                setSelectedIds([]);
                setTimeout(() => router.reload(), 300);
            })
            .catch(() => {
                addToast({
                    message: t('common.error'),
                    type: 'error',
                });
                setProcessing(false);
            });
    };

    const getRecordsForTab = (): DeletedRecord[] => {
        switch (activeTab) {
            case 'health':
                return deletedHealthRecords;
            case 'feed':
                return deletedFeedRecords;
            default:
                return deletedAnimals;
        }
    };

    const currentRecords = getRecordsForTab();

    return (
        <AppLayout>
            <Head title={t('deleted_records.title')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            {t('deleted_records.title')}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {t('deleted_records.description')}
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                    <div className="rounded-lg border border-border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            {t('animals.animals')}
                        </p>
                        <p className="text-2xl font-bold">{stats.animals}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            {t('deleted_records.health_records')}
                        </p>
                        <p className="text-2xl font-bold">
                            {stats.health_records}
                        </p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            {t('deleted_records.feed_records')}
                        </p>
                        <p className="text-2xl font-bold">
                            {stats.feed_records}
                        </p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            {t('deleted_records.reproductive_records')}
                        </p>
                        <p className="text-2xl font-bold">
                            {stats.reproductive_records}
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 border-b border-border">
                    <button
                        onClick={() => {
                            setActiveTab('animals');
                            setSelectedIds([]);
                        }}
                        className={`px-4 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'animals'
                                ? 'border-b-2 border-primary text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {t('animals.animals')} ({stats.animals})
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('health');
                            setSelectedIds([]);
                        }}
                        className={`px-4 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'health'
                                ? 'border-b-2 border-primary text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {t('deleted_records.health')} ({stats.health_records})
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('feed');
                            setSelectedIds([]);
                        }}
                        className={`px-4 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'feed'
                                ? 'border-b-2 border-primary text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {t('deleted_records.food')} ({stats.feed_records})
                    </button>
                </div>

                {/* Records Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full">
                        <thead className="bg-muted">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    <input
                                        type="checkbox"
                                        checked={
                                            selectedIds.length ===
                                                currentRecords.length &&
                                            currentRecords.length > 0
                                        }
                                        onChange={() =>
                                            toggleSelectAll(
                                                currentRecords.map((r) => r.id),
                                            )
                                        }
                                        className="h-4 w-4 rounded border-border"
                                    />
                                </th>
                                {activeTab === 'animals' && (
                                    <>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('animals.identification')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('common.status')}
                                        </th>
                                    </>
                                )}
                                {activeTab === 'health' && (
                                    <>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('animals.animal')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('deleted_records.medication')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('common.type')}
                                        </th>
                                    </>
                                )}
                                {activeTab === 'feed' && (
                                    <>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('animals.animal')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('deleted_records.food_type')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">
                                            {t('deleted_records.quantity_kg')}
                                        </th>
                                    </>
                                )}
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('deleted_records.deleted_by')}
                                </th>
                                <th className="px-6 py-3 text-right text-sm font-semibold">
                                    {t('common.actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {currentRecords.map((record) => (
                                <tr
                                    key={record.id}
                                    className="transition-colors hover:bg-muted/50"
                                >
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(
                                                record.id,
                                            )}
                                            onChange={() =>
                                                toggleSelect(record.id)
                                            }
                                            className="h-4 w-4 rounded border-border"
                                        />
                                    </td>
                                    {activeTab === 'animals' && (
                                        <>
                                            <td className="px-6 py-4 text-sm font-medium">
                                                {record.ear_number}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <Badge variant="secondary">
                                                    {record.status ||
                                                        t('common.unknown')}
                                                </Badge>
                                            </td>
                                        </>
                                    )}
                                    {activeTab === 'health' && (
                                        <>
                                            <td className="px-6 py-4 text-sm font-medium">
                                                {record.animal?.ear_number ||
                                                    t('common.unknown')}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                {record.medication_name}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <Badge variant="secondary">
                                                    {record.type}
                                                </Badge>
                                            </td>
                                        </>
                                    )}
                                    {activeTab === 'feed' && (
                                        <>
                                            <td className="px-6 py-4 text-sm font-medium">
                                                {record.animal?.ear_number ||
                                                    t('common.unknown')}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                {record.feed_type}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                {record.quantity_kg}
                                            </td>
                                        </>
                                    )}
                                    <td className="px-6 py-4 text-sm">
                                        <div className="font-medium">
                                            {record.deletedByUser?.name ||
                                                t('common.unknown')}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {new Date(
                                                record.deleted_at,
                                            ).toLocaleDateString('es-ES', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </div>
                                    </td>
                                    <td className="space-x-2 px-6 py-4 text-right">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                handleRestore(record, activeTab)
                                            }
                                            disabled={processing}
                                        >
                                            {t('deleted_records.restore')}
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() =>
                                                handleDelete(record, activeTab)
                                            }
                                            disabled={processing}
                                        >
                                            {t('common.delete')}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {currentRecords.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border p-8 text-center">
                        <p className="text-muted-foreground">
                            {t('deleted_records.no_records')}
                        </p>
                    </div>
                )}

                {selectedIds.length > 0 && (
                    <div className="rounded-lg border border-border bg-card p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">
                                {t('deleted_records.selected', {
                                    count: selectedIds.length,
                                })}
                            </p>
                            <div className="space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSelectedIds([])}
                                    disabled={processing}
                                >
                                    {t('buttons.cancel')}
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() =>
                                        handleRestoreMultiple(activeTab)
                                    }
                                    disabled={
                                        processing || selectedIds.length === 0
                                    }
                                >
                                    {t('deleted_records.restore_selected')}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Confirm Delete Dialog */}
            <Dialog
                open={showConfirmDelete}
                onOpenChange={setShowConfirmDelete}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t('deleted_records.confirm_title')}
                        </DialogTitle>
                    </DialogHeader>
                    <DialogDescription>
                        {t('deleted_records.confirm_message', {
                            name: recordToDelete?.name || '',
                        })}
                    </DialogDescription>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowConfirmDelete(false)}
                            disabled={processing}
                        >
                            {t('buttons.cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={processing}
                        >
                            {t('deleted_records.delete_permanently')}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
