import { useState } from 'react';
import { Head, usePage, useForm } from '@inertiajs/react';
import AppSidebarLayout from '@/Layouts/app/app-sidebar-layout';
import { AlertTriangle, RotateCcw, Trash2, Check, X } from 'lucide-react';

interface DeletedRecord {
    id: number;
    uuid?: string;
    ear_number?: string;
    species_id?: number;
    deleted_at: string;
    deleted_by?: number;
    status?: string;
    animal_id?: number;
    animal?: { id: number; ear_number: string };
    record_type?: string;
    record_date?: string;
    food_type?: string;
    quantity?: number;
    cost?: number;
}

interface Stats {
    animals: number;
    health_records: number;
    feed_records: number;
    reproductive_records: number;
    milk_records: number;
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
    const [activeTab, setActiveTab] = useState<'animals' | 'health' | 'feed'>(
        'animals',
    );
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [restoring, setRestoring] = useState<number | null>(null);

    const { post } = useForm();

    const getTotalDeleted = () => {
        return Object.values(stats).reduce((a, b) => a + b, 0);
    };

    const handleRestore = (type: 'animal' | 'health' | 'feed', id: number) => {
        setRestoring(id);
        post(route('deleted-records.restore'), {
            data: { type, id },
            onSuccess: () => setRestoring(null),
            onError: () => setRestoring(null),
        });
    };

    const handleRestoreMultiple = (type: 'animal' | 'health' | 'feed') => {
        if (selectedIds.length === 0) return;
        post(route('deleted-records.restore-multiple'), {
            data: { type, ids: selectedIds },
            onSuccess: () => {
                setSelectedIds([]);
            },
        });
    };

    const handleForceDelete = (
        type: 'animal' | 'health' | 'feed',
        id: number,
    ) => {
        if (
            !confirm(
                '⚠️ ¿Eliminar permanentemente? Esta acción no se puede deshacer.',
            )
        )
            return;
        post(route('deleted-records.force-delete'), {
            data: { type, id },
        });
    };

    const toggleSelect = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
        );
    };

    const toggleSelectAll = (ids: number[]) => {
        if (selectedIds.length === ids.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(ids);
        }
    };

    return (
        <AppSidebarLayout>
            <Head title="Registros Eliminados - Administración" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="flex items-center text-3xl font-bold text-gray-900">
                            <AlertTriangle className="mr-3 h-8 w-8 text-amber-500" />
                            Gestión de Registros Eliminados
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Recupera o elimina permanentemente registros
                            marcados como eliminados
                        </p>
                    </div>

                    {/* Stats Cards */}
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="text-sm font-medium text-gray-600">
                                Total Eliminados
                            </div>
                            <div className="mt-2 text-3xl font-bold text-red-600">
                                {getTotalDeleted()}
                            </div>
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="text-sm font-medium text-gray-600">
                                🐄 Animales
                            </div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">
                                {stats.animals}
                            </div>
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="text-sm font-medium text-gray-600">
                                🏥 Salud
                            </div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">
                                {stats.health_records}
                            </div>
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="text-sm font-medium text-gray-600">
                                🌾 Alimentación
                            </div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">
                                {stats.feed_records}
                            </div>
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="text-sm font-medium text-gray-600">
                                👶 Reproducción
                            </div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">
                                {stats.reproductive_records}
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="mb-4 border-b border-gray-200">
                        <div className="flex gap-8">
                            <button
                                onClick={() => {
                                    setActiveTab('animals');
                                    setSelectedIds([]);
                                }}
                                className={`px-1 py-4 text-sm font-medium ${
                                    activeTab === 'animals'
                                        ? 'border-b-2 border-blue-500 text-blue-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                🐄 Animales ({stats.animals})
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('health');
                                    setSelectedIds([]);
                                }}
                                className={`px-1 py-4 text-sm font-medium ${
                                    activeTab === 'health'
                                        ? 'border-b-2 border-blue-500 text-blue-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                🏥 Registros de Salud ({stats.health_records})
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('feed');
                                    setSelectedIds([]);
                                }}
                                className={`px-1 py-4 text-sm font-medium ${
                                    activeTab === 'feed'
                                        ? 'border-b-2 border-blue-500 text-blue-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                🌾 Registros de Alimentación (
                                {stats.feed_records})
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                        {/* Animals Tab */}
                        {activeTab === 'animals' && (
                            <div>
                                {stats.animals > 0 && (
                                    <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-3">
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    selectedIds.length ===
                                                        deletedAnimals.length &&
                                                    deletedAnimals.length > 0
                                                }
                                                onChange={() =>
                                                    toggleSelectAll(
                                                        deletedAnimals.map(
                                                            (a) => a.id,
                                                        ),
                                                    )
                                                }
                                                className="h-4 w-4 rounded border-gray-300"
                                            />
                                            <span className="text-sm font-medium text-gray-600">
                                                {selectedIds.length > 0
                                                    ? `${selectedIds.length} seleccionados`
                                                    : 'Seleccionar todos'}
                                            </span>
                                        </div>
                                        {selectedIds.length > 0 && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() =>
                                                        handleRestoreMultiple(
                                                            'animal',
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                                                >
                                                    <RotateCcw className="h-4 w-4" />
                                                    Restaurar{' '}
                                                    {selectedIds.length}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                <div className="divide-y divide-gray-200">
                                    {deletedAnimals.length > 0 ? (
                                        deletedAnimals.map((animal) => (
                                            <div
                                                key={animal.id}
                                                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(
                                                            animal.id,
                                                        )}
                                                        onChange={() =>
                                                            toggleSelect(
                                                                animal.id,
                                                            )
                                                        }
                                                        className="h-4 w-4 rounded border-gray-300"
                                                    />
                                                    <div>
                                                        <div className="font-medium text-gray-900">
                                                            {animal.ear_number}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            Eliminado:{' '}
                                                            {new Date(
                                                                animal.deleted_at,
                                                            ).toLocaleDateString(
                                                                'es-ES',
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() =>
                                                            handleRestore(
                                                                'animal',
                                                                animal.id,
                                                            )
                                                        }
                                                        disabled={
                                                            restoring ===
                                                            animal.id
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
                                                    >
                                                        {restoring ===
                                                        animal.id ? (
                                                            <>
                                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-700 border-t-transparent" />
                                                            </>
                                                        ) : (
                                                            <>
                                                                <RotateCcw className="h-4 w-4" />
                                                                Restaurar
                                                            </>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleForceDelete(
                                                                'animal',
                                                                animal.id,
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-6 py-8 text-center">
                                            <Check className="mx-auto h-12 w-12 text-green-500" />
                                            <p className="mt-2 text-gray-600">
                                                No hay animales eliminados
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Health Records Tab */}
                        {activeTab === 'health' && (
                            <div>
                                {stats.health_records > 0 && (
                                    <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-3">
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    selectedIds.length ===
                                                        deletedHealthRecords.length &&
                                                    deletedHealthRecords.length >
                                                        0
                                                }
                                                onChange={() =>
                                                    toggleSelectAll(
                                                        deletedHealthRecords.map(
                                                            (h) => h.id,
                                                        ),
                                                    )
                                                }
                                                className="h-4 w-4 rounded border-gray-300"
                                            />
                                            <span className="text-sm font-medium text-gray-600">
                                                {selectedIds.length > 0
                                                    ? `${selectedIds.length} seleccionados`
                                                    : 'Seleccionar todos'}
                                            </span>
                                        </div>
                                        {selectedIds.length > 0 && (
                                            <button
                                                onClick={() =>
                                                    handleRestoreMultiple(
                                                        'health',
                                                    )
                                                }
                                                className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                                            >
                                                <RotateCcw className="h-4 w-4" />
                                                Restaurar {selectedIds.length}
                                            </button>
                                        )}
                                    </div>
                                )}
                                <div className="divide-y divide-gray-200">
                                    {deletedHealthRecords.length > 0 ? (
                                        deletedHealthRecords.map((record) => (
                                            <div
                                                key={record.id}
                                                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(
                                                            record.id,
                                                        )}
                                                        onChange={() =>
                                                            toggleSelect(
                                                                record.id,
                                                            )
                                                        }
                                                        className="h-4 w-4 rounded border-gray-300"
                                                    />
                                                    <div>
                                                        <div className="font-medium text-gray-900">
                                                            {
                                                                record.animal
                                                                    ?.ear_number
                                                            }{' '}
                                                            -{' '}
                                                            {record.record_type}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {new Date(
                                                                record.deleted_at,
                                                            ).toLocaleDateString(
                                                                'es-ES',
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() =>
                                                            handleRestore(
                                                                'health',
                                                                record.id,
                                                            )
                                                        }
                                                        disabled={
                                                            restoring ===
                                                            record.id
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
                                                    >
                                                        {restoring ===
                                                        record.id ? (
                                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-700 border-t-transparent" />
                                                        ) : (
                                                            <RotateCcw className="h-4 w-4" />
                                                        )}
                                                        Restaurar
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleForceDelete(
                                                                'health',
                                                                record.id,
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-6 py-8 text-center">
                                            <Check className="mx-auto h-12 w-12 text-green-500" />
                                            <p className="mt-2 text-gray-600">
                                                No hay registros de salud
                                                eliminados
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Feed Records Tab */}
                        {activeTab === 'feed' && (
                            <div>
                                {stats.feed_records > 0 && (
                                    <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-3">
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    selectedIds.length ===
                                                        deletedFeedRecords.length &&
                                                    deletedFeedRecords.length >
                                                        0
                                                }
                                                onChange={() =>
                                                    toggleSelectAll(
                                                        deletedFeedRecords.map(
                                                            (f) => f.id,
                                                        ),
                                                    )
                                                }
                                                className="h-4 w-4 rounded border-gray-300"
                                            />
                                            <span className="text-sm font-medium text-gray-600">
                                                {selectedIds.length > 0
                                                    ? `${selectedIds.length} seleccionados`
                                                    : 'Seleccionar todos'}
                                            </span>
                                        </div>
                                        {selectedIds.length > 0 && (
                                            <button
                                                onClick={() =>
                                                    handleRestoreMultiple(
                                                        'feed',
                                                    )
                                                }
                                                className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                                            >
                                                <RotateCcw className="h-4 w-4" />
                                                Restaurar {selectedIds.length}
                                            </button>
                                        )}
                                    </div>
                                )}
                                <div className="divide-y divide-gray-200">
                                    {deletedFeedRecords.length > 0 ? (
                                        deletedFeedRecords.map((record) => (
                                            <div
                                                key={record.id}
                                                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(
                                                            record.id,
                                                        )}
                                                        onChange={() =>
                                                            toggleSelect(
                                                                record.id,
                                                            )
                                                        }
                                                        className="h-4 w-4 rounded border-gray-300"
                                                    />
                                                    <div>
                                                        <div className="font-medium text-gray-900">
                                                            {
                                                                record.animal
                                                                    ?.ear_number
                                                            }{' '}
                                                            - {record.food_type}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {record.quantity}kg
                                                            | ${record.cost} |{' '}
                                                            {new Date(
                                                                record.deleted_at,
                                                            ).toLocaleDateString(
                                                                'es-ES',
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() =>
                                                            handleRestore(
                                                                'feed',
                                                                record.id,
                                                            )
                                                        }
                                                        disabled={
                                                            restoring ===
                                                            record.id
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
                                                    >
                                                        {restoring ===
                                                        record.id ? (
                                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-700 border-t-transparent" />
                                                        ) : (
                                                            <RotateCcw className="h-4 w-4" />
                                                        )}
                                                        Restaurar
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleForceDelete(
                                                                'feed',
                                                                record.id,
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-6 py-8 text-center">
                                            <Check className="mx-auto h-12 w-12 text-green-500" />
                                            <p className="mt-2 text-gray-600">
                                                No hay registros de alimentación
                                                eliminados
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Info Box */}
                    {getTotalDeleted() === 0 && (
                        <div className="mt-8 rounded-lg border border-green-200 bg-green-50 p-4">
                            <div className="flex gap-3">
                                <Check className="h-5 w-5 text-green-600" />
                                <div>
                                    <h3 className="font-medium text-green-900">
                                        Sistema limpio
                                    </h3>
                                    <p className="text-sm text-green-700">
                                        No hay registros eliminados en el
                                        sistema
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppSidebarLayout>
    );
}
