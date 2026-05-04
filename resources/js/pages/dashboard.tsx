import { Head, Link } from '@inertiajs/react';
import {
    Heart,
    Baby,
    BarChart3,
    CheckCircle,
    TrendingUp,
    FileText,
    Utensils,
} from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import CircularProgressChart from '@/components/circular-progress-chart';
import CreateAnimalModal from '@/components/create-animal-modal';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface AnalyticsData {
    total_animals: number;
    active_animals: number;
    animals_by_status: Record<string, number>;
    animals_by_sex: Record<string, number>;
    total_health_costs: number;
    total_feed_costs: number;
    last_month_health_costs: number;
    last_month_feed_costs: number;
    avg_daily_weight_gain: number;
}

interface Props {
    animals: Animal[];
}

// Función para formatear números con comas de miles
const formatNumber = (value: number | string, decimals = 0): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export default function Dashboard({ animals }: Props) {
    const { t } = useTranslation();
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
        null,
    );

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await fetch('/api/analytics/dashboard-stats');
                const data = await response.json();
                setAnalyticsData(data);
            } catch (error) {
                console.error('Error fetching analytics:', error);
            }
        };

        fetchAnalytics();
    }, []);

    const {
        totalInventory,
        activeAnimals,
        maleProportion,
        femaleProportion,
        upcomingEvents,
    } = useMemo(() => {
        const totalInventory = animals.length;
        const activeAnimals = animals.filter(
            (a) => a.status === 'active',
        ).length;
        const maleProportion = animals.filter((a) => a.sex === 'M').length;
        const femaleProportion = animals.filter((a) => a.sex === 'F').length;

        // Upcoming important dates
        const upcomingEvents = animals
            .filter((a) => a.insemination_date || a.calving_date)
            .map((a) => ({
                id: a.id,
                ear: a.ear_number,
                type: a.calving_date ? 'calving' : 'insemination',
                date: new Date(a.calving_date || a.insemination_date || ''),
            }))
            .sort((a, b) => a.date.getTime() - b.date.getTime())
            .slice(0, 3);

        return {
            totalInventory,
            activeAnimals,
            maleProportion,
            femaleProportion,
            upcomingEvents,
        };
    }, [animals]);

    return (
        <AppLayout
            breadcrumbs={[{ title: t('nav.dashboard'), href: '/dashboard' }]}
        >
            <Head title={t('nav.dashboard')} />

            <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('nav.dashboard')}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {t('dashboard.subtitle')}
                    </p>
                </div>

                {/* Global Metrics Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Total Inventory */}
                    <div className="rounded-lg border border-border bg-card p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground uppercase">
                                {t('dashboard.total_animals')}
                            </p>
                            <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">
                            {totalInventory}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t('dashboard.heads')}
                        </p>
                    </div>

                    {/* Active Animals */}
                    <div className="rounded-lg border border-border bg-card p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground uppercase">
                                {t('dashboard.active')}
                            </p>
                            <CheckCircle className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">
                            {activeAnimals}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {totalInventory > 0
                                ? (
                                      (activeAnimals / totalInventory) *
                                      100
                                  ).toFixed(0)
                                : 0}
                            % {t('dashboard.of_total')}
                        </p>
                    </div>

                    {/* Health Costs */}
                    <div className="rounded-lg border border-border bg-card p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground uppercase">
                                {t('health.vaccine')} & {t('health.treatment')}
                            </p>
                            <Heart className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                            $
                            {formatNumber(
                                analyticsData?.total_health_costs ?? 0,
                            )}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            $
                            {formatNumber(
                                analyticsData?.last_month_health_costs ?? 0,
                            )}{' '}
                            {t('dashboard.this_month')}
                        </p>
                    </div>

                    {/* Feed Costs */}
                    <div className="rounded-lg border border-border bg-card p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground uppercase">
                                {t('feed.feed_type')} {t('dashboard.expenses')}
                            </p>
                            <Utensils className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                            $
                            {formatNumber(analyticsData?.total_feed_costs ?? 0)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            $
                            {formatNumber(
                                analyticsData?.last_month_feed_costs ?? 0,
                            )}{' '}
                            {t('dashboard.this_month')}
                        </p>
                    </div>
                </div>

                {/* Herd Composition & Quick Actions */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Gender Distribution */}
                    <div className="rounded-lg border border-border bg-card p-6 lg:col-span-2">
                        <h3 className="mb-6 text-lg font-bold text-foreground">
                            {t('dashboard.herd_composition')}
                        </h3>
                        {totalInventory > 0 ? (
                            <div className="grid grid-cols-2 gap-6">
                                <CircularProgressChart
                                    percentage={
                                        (maleProportion / totalInventory) * 100
                                    }
                                    label={t('dashboard.males')}
                                    count={maleProportion}
                                    strokeColor="#0066cc"
                                />
                                <CircularProgressChart
                                    percentage={
                                        (femaleProportion / totalInventory) *
                                        100
                                    }
                                    label={t('dashboard.females')}
                                    count={femaleProportion}
                                    strokeColor="#8b5cf6"
                                />
                            </div>
                        ) : (
                            <div className="py-8 text-center text-muted-foreground">
                                <p>{t('dashboard.no_animals_inventory')}</p>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="rounded-lg border border-border bg-card p-6">
                        <h3 className="mb-4 text-lg font-bold text-foreground">
                            {t('dashboard.quick_actions')}
                        </h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => setOpenCreateModal(true)}
                                className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                            >
                                {t('animals.add_new')}
                            </button>
                            <Link
                                href="/animals"
                                className="block w-full rounded-lg border border-border px-4 py-3 text-center text-sm font-semibold text-foreground transition hover:bg-muted"
                            >
                                {t('dashboard.view_all')}
                            </Link>
                            <Link
                                href="/analytics"
                                className="flex w-full justify-center gap-2 rounded-lg border border-primary/50 px-4 py-3 font-semibold text-primary transition hover:bg-primary/5"
                            >
                                <TrendingUp className="h-4 w-4" />
                                {t('nav.analytics')}
                            </Link>
                            <Link
                                href="/reports"
                                className="flex w-full justify-center gap-2 rounded-lg border border-border px-4 py-3 font-semibold text-foreground transition hover:bg-muted"
                            >
                                <FileText className="h-4 w-4" />
                                {t('nav.reports')}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Upcoming Events & Alerts */}
                {upcomingEvents.length > 0 && (
                    <div className="rounded-lg border border-border bg-card p-6">
                        <h3 className="mb-4 text-lg font-bold text-foreground">
                            {t('dashboard.upcoming_events')}
                        </h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {upcomingEvents.map((event) => (
                                <div
                                    key={event.id}
                                    className="rounded-lg border border-border p-4 transition hover:border-primary/50"
                                >
                                    <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                        {event.type === 'calving' ? (
                                            <>
                                                <Heart className="h-4 w-4 text-muted-foreground" />{' '}
                                                {t('dashboard.calving')}
                                            </>
                                        ) : (
                                            <>
                                                <Baby className="h-4 w-4 text-muted-foreground" />{' '}
                                                {t('dashboard.insemination')}
                                            </>
                                        )}
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-foreground">
                                        {event.ear}
                                    </p>
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {event.date.toLocaleDateString(
                                            document.documentElement.lang ||
                                                'en-US',
                                            {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            },
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Animals */}
                <div className="overflow-hidden rounded-lg border border-border bg-card p-6">
                    <div className="mb-6 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-foreground">
                            {t('dashboard.recent_animals')}
                        </h3>
                        <Link
                            href="/animals"
                            className="text-sm font-medium text-muted-foreground hover:text-foreground"
                        >
                            {t('dashboard.view_all')} →
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b-2 border-primary/20 bg-linear-to-r from-primary/5 to-transparent text-left font-semibold">
                                    <th className="px-6 py-4 text-foreground">
                                        {t('animals.id')}
                                    </th>
                                    <th className="px-6 py-4 text-foreground">
                                        {t('animals.arete')}
                                    </th>
                                    <th className="px-6 py-4 text-foreground">
                                        Raza
                                    </th>
                                    <th className="px-6 py-4 text-foreground">
                                        {t('animals.sex')}
                                    </th>
                                    <th className="px-6 py-4 text-right text-foreground">
                                        {t('dashboard.weight')}
                                    </th>
                                    <th className="px-6 py-4 text-right text-foreground">
                                        {t('animals.investment')}
                                    </th>
                                    <th className="px-6 py-4 text-foreground">
                                        {t('animals.status')}
                                    </th>
                                    <th className="px-6 py-4 text-center text-foreground">
                                        {t('dashboard.details')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {animals.slice(0, 5).length > 0 ? (
                                    animals.slice(0, 5).map((animal) => {
                                        const currentWeight =
                                            Number(animal.current_weight) || 0;
                                        const birthWeight =
                                            Number(animal.birth_weight) || 0;
                                        const totalCost =
                                            Number(animal.total_cost) || 0;
                                        return (
                                            <tr
                                                key={animal.id}
                                                className="border-b border-border/30 transition-colors duration-200 hover:bg-primary/3"
                                            >
                                                <td className="px-6 py-5 font-semibold whitespace-nowrap text-foreground">
                                                    #{animal.id}
                                                </td>
                                                <td className="px-6 py-5 font-semibold whitespace-nowrap text-foreground">
                                                    {animal.ear_number}
                                                </td>
                                                <td className="px-6 py-5 text-sm whitespace-nowrap text-muted-foreground">
                                                    {animal.breed || '—'}
                                                </td>
                                                <td className="px-6 py-5 text-lg whitespace-nowrap text-muted-foreground">
                                                    {animal.sex === 'M'
                                                        ? 'M'
                                                        : 'F'}
                                                </td>
                                                <td className="px-6 py-5 text-right font-medium whitespace-nowrap text-foreground">
                                                    {currentWeight > 0
                                                        ? `${formatNumber(currentWeight)}`
                                                        : birthWeight > 0
                                                          ? `${formatNumber(birthWeight)}`
                                                          : '—'}{' '}
                                                    <span className="text-xs text-muted-foreground">
                                                        kg
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 text-right whitespace-nowrap">
                                                    <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                                                        $
                                                        {formatNumber(
                                                            totalCost,
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 whitespace-nowrap">
                                                    {animal.status ===
                                                        'active' && (
                                                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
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
                                                </td>
                                                <td className="px-6 py-5 text-center whitespace-nowrap">
                                                    <Link
                                                        href={`/animals/${animal.uuid || animal.id}`}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-all duration-200 hover:bg-primary/90 hover:shadow-md"
                                                    >
                                                        <span>
                                                            {t('buttons.view')}
                                                        </span>
                                                        <span className="text-sm">
                                                            →
                                                        </span>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-muted-foreground"
                                        >
                                            {t('dashboard.empty_animals')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <CreateAnimalModal
                open={openCreateModal}
                onOpenChange={setOpenCreateModal}
            />
        </AppLayout>
    );
}
