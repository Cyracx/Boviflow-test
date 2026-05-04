import { Head, Link } from '@inertiajs/react';
import { Plus, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
    path: string;
}

interface PaginatedAnimals {
    data: Animal[];
    links: PaginationLink[];
    meta: PaginationMeta;
}

interface Props {
    animals: PaginatedAnimals;
}

export default function GenealogyIndex({ animals: initialAnimals }: Props) {
    const { t } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'alpha'>('asc');
    const [sexFilter, setSexFilter] = useState<'all' | 'M' | 'F'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    const filteredAnimals = useMemo(() => {
        const animals = initialAnimals?.data || [];
        let result = animals.filter((animal) => animal && animal.ear_number);

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter(
                (animal) =>
                    animal.ear_number.toLowerCase().includes(term) ||
                    (animal.status?.toLowerCase() || '').includes(term),
            );
        }

        // Sex filter
        if (sexFilter !== 'all') {
            result = result.filter((animal) => animal.sex === sexFilter);
        }

        // Sort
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
    }, [initialAnimals?.data, searchTerm, sexFilter, sortOrder]);

    const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);
    const paginatedAnimals = filteredAnimals.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('nav.genealogy') || 'Genealogy',
                    href: '/genealogy',
                },
            ]}
        >
            <Head title={t('nav.genealogy') || 'Genealogy'} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-3xl font-bold text-foreground">
                            {t('nav.genealogy') || 'Genealogy'}
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            {t('genealogy.view_and_manage') ||
                                'View and manage your herd genealogy tree'}
                        </p>
                    </div>
                </div>

                {/* Search Bar and Filters */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                            {t('genealogy.sort_ascending')}
                        </option>
                        <option value="desc">
                            {t('genealogy.sort_descending')}
                        </option>
                        <option value="alpha">
                            {t('genealogy.sort_alphabetical')}
                        </option>
                    </select>

                    {/* Sex Filter */}
                    <select
                        value={sexFilter}
                        onChange={(e) => {
                            setSexFilter(e.target.value as 'all' | 'M' | 'F');
                            setCurrentPage(1);
                        }}
                        className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                    >
                        <option value="all">{t('genealogy.all')}</option>
                        <option value="M">{t('animals.male')}</option>
                        <option value="F">{t('animals.female')}</option>
                    </select>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {paginatedAnimals && paginatedAnimals.length > 0 ? (
                        paginatedAnimals.map((animal) => (
                            <Link
                                key={animal.id}
                                href={`/genealogy/${animal.uuid}`}
                                className="block"
                            >
                                <div className="cursor-pointer rounded-lg border border-border p-4 transition-colors hover:bg-muted">
                                    <p className="font-semibold text-foreground">
                                        {animal.ear_number}
                                    </p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {animal.sex === 'M'
                                            ? t('animals.male')
                                            : t('animals.female')}
                                    </p>
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {t('genealogy.born')}{' '}
                                        {new Date(
                                            animal.birth_date,
                                        ).toLocaleDateString('es-ES')}
                                    </p>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="mt-4 w-full"
                                    >
                                        {t('genealogy.view_genealogy_tree')}
                                    </Button>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <div className="col-span-full py-12 text-center">
                            <p className="mb-4 text-muted-foreground">
                                {t('genealogy.no_animals_found')}.{' '}
                                {t('genealogy.add_animals_first')}.
                            </p>
                            <Link href="/animals/create">
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    {t('animals.add_new')}
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {filteredAnimals.length > itemsPerPage && (
                    <div className="flex items-center justify-between rounded-lg border-t border-border bg-muted/50 px-4 py-3">
                        <p className="text-sm text-muted-foreground">
                            {t('animals.showing')}{' '}
                            <span className="font-semibold">
                                {(currentPage - 1) * itemsPerPage + 1}
                            </span>{' '}
                            {t('animals.of')}{' '}
                            <span className="font-semibold">
                                {Math.min(
                                    currentPage * itemsPerPage,
                                    filteredAnimals.length,
                                )}
                            </span>{' '}
                            {t('animals.of')}{' '}
                            <span className="font-semibold">
                                {filteredAnimals.length}
                            </span>{' '}
                            {t('animals.animals')}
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
