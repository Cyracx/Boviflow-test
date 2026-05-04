import { Head } from '@inertiajs/react';
import { Heart, Plus, X } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';
import FeedRecordForm from './partials/feed-record-form';
import GestationStatus from './partials/gestation-status';
import HealthRecordForm from './partials/health-record-form';
import HealthScore from './partials/health-score';
import ProfitabilityMetrics from './partials/profitability-metrics';
import QRCodeSection from './partials/qr-code-section';
import ReproductiveRecordForm from './partials/reproductive-record-form';

interface Props {
    animal: Animal;
}

const formatNumber = (value: number | string, decimals = 0): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export default function Show({ animal }: Props) {
    const { t } = useTranslation();
    const [openForms, setOpenForms] = useState(false);
    const [activeTab, setActiveTab] = useState<'health' | 'feed'>('health');

    const birthDate = new Date(animal.birth_date);
    const today = new Date();
    const ageInMonths =
        (today.getFullYear() - birthDate.getFullYear()) * 12 +
        (today.getMonth() - birthDate.getMonth());

    const currentWeight =
        Number(animal.current_weight) || Number(animal.birth_weight) || 0;
    const totalCost = Number(animal.total_cost) || 0;
    const dailyGain = Number(animal.daily_weight_gain) || 0;

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('animals.title'),
                    href: route('animals.index'),
                },
                {
                    title: animal.ear_number,
                    href: '#',
                },
            ]}
        >
            <Head title={`Animal ${animal.ear_number}`} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-3xl font-bold text-foreground">
                        Animal {animal.ear_number}
                    </h1>

                    <button
                        onClick={() => setOpenForms(!openForms)}
                        className="flex items-center gap-2 rounded-lg border border-border bg-foreground px-4 py-2 text-sm font-bold text-background transition-colors hover:bg-foreground/90"
                    >
                        {openForms ? (
                            <>
                                <X className="h-4 w-4" /> Cancelar
                            </>
                        ) : (
                            <>
                                <Plus className="h-4 w-4" />{' '}
                                {t('animals_show.add_record')}
                            </>
                        )}
                    </button>
                </div>

                {openForms && (
                    <div className="animate-in rounded-lg border border-border bg-muted/20 p-6 fade-in slide-in-from-top-4">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            <HealthRecordForm animalId={animal.id} />
                            <FeedRecordForm animalId={animal.id} />
                            <ReproductiveRecordForm animalId={animal.id} />
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-6">
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            <div className="rounded-lg border border-border p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals.ear_number')}
                                </p>
                                <p className="mt-2 truncate text-xl font-bold text-foreground">
                                    {animal.ear_number}
                                </p>
                            </div>
                            <div className="rounded-lg border border-border p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals_extra.status')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground capitalize">
                                    {animal.status === 'active'
                                        ? `${t('animals.active')}`
                                        : animal.status}
                                </p>
                            </div>
                            <div className="rounded-lg border border-border p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals.sex')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground">
                                    {animal.sex === 'M'
                                        ? `${t('health.male')}`
                                        : `${t('health.female')}`}
                                </p>
                            </div>
                            <div className="rounded-lg border border-border p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals_show.age')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground">
                                    {ageInMonths}{' '}
                                    <span className="text-sm text-muted-foreground">
                                        m
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-lg border border-border bg-muted/10 p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals_extra.current')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground">
                                    {formatNumber(currentWeight, 1)}{' '}
                                    <span className="text-sm">kg</span>
                                </p>
                            </div>
                            <div className="rounded-lg border border-border bg-muted/10 p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals_show.daily_gain')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground">
                                    {formatNumber(dailyGain, 2)}{' '}
                                    <span className="text-sm">kg</span>
                                </p>
                            </div>
                            <div className="rounded-lg border border-border bg-muted/10 p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals_show.birth_weight')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground">
                                    {formatNumber(animal.birth_weight || 0, 1)}{' '}
                                    <span className="text-sm">kg</span>
                                </p>
                            </div>
                            <div className="rounded-lg border border-border bg-muted/10 p-4">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {t('animals_show.total_cost')}
                                </p>
                                <p className="mt-2 text-xl font-bold text-foreground">
                                    ${formatNumber(totalCost)}
                                </p>
                            </div>
                        </div>

                        <ProfitabilityMetrics animal={animal} />

                        <div className="rounded-lg border border-border">
                            <div className="flex border-b border-border bg-muted/30">
                                <button
                                    onClick={() => setActiveTab('health')}
                                    className={`flex-1 px-3 py-4 text-xs font-bold transition-colors sm:px-4 sm:text-sm ${
                                        activeTab === 'health'
                                            ? 'border-b-2 border-foreground text-foreground'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    {t('animals_show.health_records')}
                                </button>
                                <button
                                    onClick={() => setActiveTab('feed')}
                                    className={`flex-1 px-3 py-4 text-xs font-bold transition-colors sm:px-4 sm:text-sm ${
                                        activeTab === 'feed'
                                            ? 'border-b-2 border-foreground text-foreground'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    {t('animals_show.feed_records')}
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full divide-y divide-border">
                                    <thead className="bg-muted/10">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase sm:px-4"
                                            >
                                                {t('animals_show.date')}
                                            </th>
                                            {activeTab === 'health' ? (
                                                <>
                                                    <th
                                                        scope="col"
                                                        className="px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase sm:px-4"
                                                    >
                                                        {t('animals_show.type')}
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="hidden px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase sm:table-cell sm:px-4"
                                                    >
                                                        {t(
                                                            'animals_show.medication',
                                                        )}
                                                    </th>
                                                </>
                                            ) : (
                                                <>
                                                    <th
                                                        scope="col"
                                                        className="px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase sm:px-4"
                                                    >
                                                        {t('feed.feed_type')}
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="hidden px-3 py-2 text-right text-xs font-medium text-muted-foreground uppercase sm:table-cell sm:px-4"
                                                    >
                                                        Qty
                                                    </th>
                                                </>
                                            )}
                                            <th
                                                scope="col"
                                                className="px-3 py-2 text-right text-xs font-medium text-muted-foreground uppercase sm:px-4"
                                            >
                                                {t('animals_show.cost')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {activeTab === 'health' ? (
                                            animal.health_records &&
                                            animal.health_records.length > 0 ? (
                                                animal.health_records
                                                    .slice(0, 5)
                                                    .map((record) => (
                                                        <tr
                                                            key={record.id}
                                                            className="transition-colors hover:bg-muted/30"
                                                        >
                                                            <td className="px-3 py-3 text-xs font-medium whitespace-nowrap text-foreground sm:px-4 sm:text-sm">
                                                                {new Date(
                                                                    record.record_date,
                                                                ).toLocaleDateString(
                                                                    'en-US',
                                                                    {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                    },
                                                                )}
                                                            </td>
                                                            <td className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground capitalize sm:px-4 sm:text-sm">
                                                                {record.type}
                                                            </td>
                                                            <td className="hidden px-3 py-3 text-xs text-muted-foreground sm:table-cell sm:px-4 sm:text-sm">
                                                                {
                                                                    record.medication_name
                                                                }
                                                            </td>
                                                            <td className="px-3 py-3 text-right text-xs font-medium whitespace-nowrap text-foreground sm:px-4 sm:text-sm">
                                                                ${record.cost}
                                                            </td>
                                                        </tr>
                                                    ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-3 py-8 text-center text-xs text-muted-foreground italic sm:px-4 sm:text-sm"
                                                    >
                                                        No health records
                                                    </td>
                                                </tr>
                                            )
                                        ) : animal.feed_records &&
                                          animal.feed_records.length > 0 ? (
                                            animal.feed_records
                                                .slice(0, 5)
                                                .map((record) => (
                                                    <tr
                                                        key={record.id}
                                                        className="transition-colors hover:bg-muted/30"
                                                    >
                                                        <td className="px-3 py-3 text-xs font-medium whitespace-nowrap text-foreground sm:px-4 sm:text-sm">
                                                            {new Date(
                                                                record.record_date,
                                                            ).toLocaleDateString(
                                                                'en-US',
                                                                {
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                },
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-3 text-xs text-muted-foreground sm:px-4 sm:text-sm">
                                                            {record.feed_type}
                                                        </td>
                                                        <td className="hidden px-3 py-3 text-right text-xs whitespace-nowrap text-muted-foreground sm:table-cell sm:px-4 sm:text-sm">
                                                            {record.quantity_kg}
                                                        </td>
                                                        <td className="px-3 py-3 text-right text-xs font-medium whitespace-nowrap text-foreground sm:px-4 sm:text-sm">
                                                            ${record.cost}
                                                        </td>
                                                    </tr>
                                                ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="px-3 py-8 text-center text-xs text-muted-foreground italic sm:px-4 sm:text-sm"
                                                >
                                                    No feed records
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 lg:col-span-6">
                        <HealthScore animal={animal} />

                        <GestationStatus animal={animal} />

                        <div className="rounded-lg border border-border p-5">
                            <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
                                <Heart className="h-5 w-5 text-foreground" />
                                <h3 className="text-lg font-bold text-foreground">
                                    {t('animals_show.reproductive_control')}
                                </h3>
                            </div>

                            <div className="flex flex-col gap-3">
                                {animal.mating_date && (
                                    <div className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                                        <p className="text-xs font-medium text-muted-foreground uppercase">
                                            {t('animals_show.last_mating')}
                                        </p>
                                        <p className="text-sm font-bold text-foreground">
                                            {new Date(
                                                animal.mating_date,
                                            ).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                )}
                                {animal.insemination_date && (
                                    <div className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                                        <p className="text-xs font-medium text-muted-foreground uppercase">
                                            {t(
                                                'animals_show.last_insemination',
                                            )}
                                        </p>
                                        <p className="text-sm font-bold text-foreground">
                                            {new Date(
                                                animal.insemination_date,
                                            ).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                )}
                                {animal.calving_date && (
                                    <div className="flex items-center justify-between rounded-md border border-border/50 bg-muted/20 p-3">
                                        <p className="text-xs font-medium text-muted-foreground uppercase">
                                            {t('animals_show.expected_calving')}
                                        </p>
                                        <p className="text-sm font-bold text-foreground">
                                            {new Date(
                                                animal.calving_date,
                                            ).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                )}
                                {!animal.mating_date &&
                                    !animal.insemination_date &&
                                    !animal.calving_date && (
                                        <p className="py-2 text-center text-sm text-muted-foreground italic">
                                            Sin registros reproductivos
                                        </p>
                                    )}
                            </div>
                        </div>

                        <QRCodeSection animal={animal} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
