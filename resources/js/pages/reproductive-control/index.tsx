import { Head, Link } from '@inertiajs/react';
import { Search, X, ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import AddReproductiveRecordModal from '@/components/add-reproductive-record-modal';
import EditReproductiveAnimalModal from '@/components/edit-reproductive-animal-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface ReproductiveAnimal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: 'M' | 'F';
    status: string;
    mating_date?: string;
    insemination_date?: string;
    calving_date?: string;
}

interface Props {
    animals: {
        data: ReproductiveAnimal[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals_list?: Array<{
        id: number;
        uuid: string;
        ear_number: string;
        sex: 'M' | 'F';
    }>;
}

const getReproductiveStatus = (
    animal: ReproductiveAnimal,
    t: (key: string) => string,
) => {
    if (animal.calving_date) {
        const calvingDate = new Date(animal.calving_date);
        const today = new Date();
        if (calvingDate > today) {
            return {
                status: t('reproductive.status_expected_calving'),
                variant: 'default' as const,
            };
        } else {
            return {
                status: t('reproductive.status_calved'),
                variant: 'secondary' as const,
            };
        }
    }
    if (animal.insemination_date) {
        return {
            status: t('reproductive.status_inseminated'),
            variant: 'secondary' as const,
        };
    }
    if (animal.mating_date) {
        return {
            status: t('reproductive.status_mated'),
            variant: 'secondary' as const,
        };
    }
    return {
        status: t('reproductive.status_no_record'),
        variant: 'outline' as const,
    };
};

export default function ReproductiveControlIndex({
    animals,
    animals_list,
}: Props) {
    const { t } = useTranslation();
    const [showModal, setShowModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedAnimal, setSelectedAnimal] =
        useState<ReproductiveAnimal | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<
        'asc' | 'desc' | 'alpha' | 'sex'
    >('asc');
    const [sexFilter, setSexFilter] = useState<'all' | 'M' | 'F'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    const filteredAnimals = useMemo(() => {
        let result = animals.data;

        // Filter
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter((animal) =>
                animal.ear_number.toLowerCase().includes(term),
            );
        }

        if (sexFilter !== 'all') {
            result = result.filter((animal) => animal.sex === sexFilter);
        }

        const sorted = [...result];
        switch (sortOrder) {
            case 'asc':
                sorted.sort(
                    (a, b) =>
                        Number(a?.ear_number || 0) - Number(b?.ear_number || 0),
                );
                break;
            case 'desc':
                sorted.sort(
                    (a, b) =>
                        Number(b?.ear_number || 0) - Number(a?.ear_number || 0),
                );
                break;
            case 'alpha':
                sorted.sort((a, b) => {
                    const aNum = a?.ear_number || '';
                    const bNum = b?.ear_number || '';
                    return aNum.localeCompare(bNum);
                });
                break;
            case 'sex':
                sorted.sort((a, b) => {
                    if (a?.sex === b?.sex) return 0;
                    return a?.sex === 'M' ? -1 : 1;
                });
                break;
        }

        return sorted;
    }, [animals.data, searchTerm, sortOrder, sexFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);
    const paginatedAnimals = filteredAnimals.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const calvingExpected = filteredAnimals.filter((a) => {
        if (a.calving_date) {
            const calvingDate = new Date(a.calving_date);
            const today = new Date();
            return calvingDate > today;
        }
        return false;
    }).length;

    const inseminated = filteredAnimals.filter(
        (a) => a.insemination_date && !a.calving_date,
    ).length;
    const mated = filteredAnimals.filter(
        (a) => a.mating_date && !a.insemination_date,
    ).length;

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('reproductive.title'),
                    href: '/reproductive-control',
                },
            ]}
        >
            <Head title={t('reproductive.title')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('reproductive.title')}
                    </h1>
                    <div className="flex gap-2">
                        <Button onClick={() => setShowModal(true)}>
                            {t('reproductive.add_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">
                                {t('reproductive.back_to_animals')}
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Modal */}
                <AddReproductiveRecordModal
                    open={showModal}
                    onOpenChange={setShowModal}
                    animals={animals_list || []}
                />

                <EditReproductiveAnimalModal
                    open={openEditModal}
                    onOpenChange={setOpenEditModal}
                    animal={selectedAnimal}
                />

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">
                            {t('reproductive.total_animals')}
                        </h3>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            {filteredAnimals.length}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">
                            {t('reproductive.calving_expected')}
                        </h3>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            {calvingExpected}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">
                            {t('reproductive.inseminated')}
                        </h3>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            {inseminated}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">
                            {t('reproductive.mated')}
                        </h3>
                        <p className="mt-2 text-4xl font-bold text-foreground">
                            {mated}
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
                                    e.target.value as
                                        | 'asc'
                                        | 'desc'
                                        | 'alpha'
                                        | 'sex',
                                );
                                setCurrentPage(1);
                            }}
                            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="asc">Menor a Mayor</option>
                            <option value="desc">Mayor a Menor</option>
                            <option value="alpha">Alfabético</option>
                            <option value="sex">Por Sexo (M/H)</option>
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
                                        {t('reproductive.table_actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {paginatedAnimals &&
                                paginatedAnimals.length > 0 ? (
                                    paginatedAnimals.map((animal) => {
                                        const reprStatus =
                                            getReproductiveStatus(animal, t);
                                        return (
                                            <tr
                                                key={animal.id}
                                                className="transition-colors hover:bg-muted/50"
                                            >
                                                <td className="px-4 py-3 text-xs font-medium">
                                                    {animal.ear_number}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {animal.sex === 'M'
                                                        ? t('reproductive.male')
                                                        : t(
                                                              'reproductive.female',
                                                          )}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {animal.mating_date
                                                        ? new Date(
                                                              animal.mating_date,
                                                          ).toLocaleDateString(
                                                              'en-US',
                                                              {
                                                                  year: 'numeric',
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          )
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {animal.insemination_date
                                                        ? new Date(
                                                              animal.insemination_date,
                                                          ).toLocaleDateString(
                                                              'en-US',
                                                              {
                                                                  year: 'numeric',
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          )
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {animal.calving_date
                                                        ? new Date(
                                                              animal.calving_date,
                                                          ).toLocaleDateString(
                                                              'en-US',
                                                              {
                                                                  year: 'numeric',
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          )
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <Badge
                                                        variant={
                                                            reprStatus.variant
                                                        }
                                                    >
                                                        {reprStatus.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => {
                                                                setSelectedAnimal(
                                                                    animal,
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
                                                            href={`/animals/${animal.uuid}`}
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
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-8 text-center"
                                        >
                                            <p className="text-muted-foreground">
                                                {t('reproductive.no_records')}
                                            </p>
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
                            registros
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
        </AppLayout>
    );
}
