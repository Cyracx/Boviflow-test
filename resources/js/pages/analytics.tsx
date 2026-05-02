import { Head } from '@inertiajs/react';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import CostAnalysisChart from '@/components/charts/CostAnalysisChart';
import DashboardStatsWidget from '@/components/charts/DashboardStatsWidget';

import MonthlyExpensesChart from '@/components/charts/MonthlyExpensesChart';
import SpeciesChart from '@/components/charts/SpeciesChart';
import WeightGrowthChart from '@/components/charts/WeightGrowthChart';
import WeightTrackingChart from '@/components/charts/WeightTrackingChart';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface DashboardStats {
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

interface SpeciesData {
    name: string;
    value: number;
}

interface WeightData {
    ear_number: string;
    current_weight: number;
    current_weight_date: string;
    days_since_weigh: number | null;
    daily_weight_gain: number;
    estimated_monthly_gain: number;
    birth_date: string;
    age_days: number | null;
}

interface CostData {
    ear_number: string;
    health_costs: number;
    feed_costs: number;
    total_cost: number;
}

interface MonthlyExpensesData {
    months: string[];
    health_expenses: number[];
    feed_expenses: number[];
}

interface AnalyticsData {
    dashboard_stats?: DashboardStats;
    species_distribution?: SpeciesData[];
    weight_growth?: WeightData[];
    cost_analysis?: CostData[];
    monthly_expenses?: MonthlyExpensesData;
}

export default function Analytics() {
    const { t } = useTranslation();
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
        null,
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAllAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/all', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setAnalyticsData(data);
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllAnalytics();
    }, [fetchAllAnalytics]);

    const memoizedAnalyticsData = useMemo(() => analyticsData, [analyticsData]);

    if (loading) {
        return (
            <AppLayout
                breadcrumbs={[
                    { title: t('nav.analytics'), href: '/analytics' },
                ]}
            >
                <Head title={t('analytics.title')} />
                <div className="flex min-h-96 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
                    <p className="text-muted-foreground">
                        {t('common.loading')}
                    </p>
                </div>
            </AppLayout>
        );
    }

    if (error) {
        return (
            <AppLayout
                breadcrumbs={[
                    { title: t('nav.analytics'), href: '/analytics' },
                ]}
            >
                <Head title={t('analytics.title')} />
                <div className="flex min-h-96 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
                    <p className="text-amber-600">Error: {error}</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout
            breadcrumbs={[{ title: t('nav.analytics'), href: '/analytics' }]}
        >
            <Head title={t('analytics.title')} />

            <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('analytics.title')}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {t('analytics.description')}
                    </p>
                </div>

                {/* Main Statistics */}
                <div>
                    <h2 className="mb-4 text-2xl font-bold text-foreground">
                        {t('analytics.general_statistics')}
                    </h2>
                    <DashboardStatsWidget
                        preloadedData={memoizedAnalyticsData?.dashboard_stats}
                    />
                </div>

                {/* Charts Section */}
                <div>
                    <h2 className="mb-4 text-2xl font-bold text-foreground">
                        {t('analytics.cost_analysis')} &{' '}
                        {t('analytics.weight_growth')}
                    </h2>

                    {/* Charts Row 1 - Two columns */}
                    <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Species Distribution */}
                        <div className="flex flex-col overflow-hidden rounded-lg border border-border p-6">
                            <h3 className="mb-4 shrink-0 text-lg font-bold text-foreground">
                                {t('analytics.species_distribution')}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {t('analytics.species_distribution_subtitle')}
                            </p>
                            <div className="mt-5 min-w-0 flex-1 overflow-hidden">
                                <SpeciesChart
                                    preloadedData={
                                        memoizedAnalyticsData?.species_distribution
                                    }
                                />
                            </div>
                        </div>

                        {/* Cost Analysis */}
                        <div className="flex flex-col overflow-hidden rounded-lg border border-border p-6">
                            <h3 className="mb-4 shrink-0 text-lg font-bold text-foreground">
                                {t('analytics.cost_analysis')}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {t('analytics.cost_analysis_subtitle')}
                            </p>
                            <div className="mt-5 min-w-0 flex-1 overflow-hidden">
                                <CostAnalysisChart
                                    preloadedData={
                                        memoizedAnalyticsData?.cost_analysis
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* Charts Row 2 - Weight Growth (Graph) + Tracking (Table) Side by Side */}
                    <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Weight Evolution Chart */}
                        <div className="rounded-lg border border-border p-6">
                            <h3 className="mb-4 text-lg font-bold text-foreground">
                                {t('analytics.average_weight_evolution')}
                            </h3>
                            <p className="mb-4 text-sm text-muted-foreground">
                                {t(
                                    'analytics.average_weight_evolution_subtitle',
                                )}
                            </p>
                            <WeightGrowthChart
                                preloadedData={
                                    memoizedAnalyticsData?.weight_evolution
                                }
                            />
                        </div>

                        {/* Weight Tracking Table */}
                        <div className="rounded-lg border border-border p-6">
                            <h3 className="mb-4 text-lg font-bold text-foreground">
                                {t('analytics.weight_growth')}
                            </h3>
                            <p className="mb-4 text-sm text-muted-foreground">
                                {t('analytics.weight_tracking_subtitle')}
                            </p>
                            <div className="max-h-96 overflow-auto">
                                <WeightTrackingChart
                                    preloadedData={
                                        memoizedAnalyticsData?.weight_growth
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* Charts Row 3 - Monthly Expenses */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="mb-4 text-lg font-bold text-foreground">
                            {t('analytics.monthly_expenses')}
                        </h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                            {t('analytics.monthly_expenses_subtitle')}
                        </p>
                        <div className="flex flex-col overflow-hidden">
                            <div className="min-w-0 flex-1 overflow-hidden">
                                <MonthlyExpensesChart
                                    preloadedData={
                                        memoizedAnalyticsData?.monthly_expenses
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
