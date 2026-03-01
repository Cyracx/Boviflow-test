import { Head } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import CostAnalysisChart from '@/components/charts/CostAnalysisChart';
import DashboardStatsWidget from '@/components/charts/DashboardStatsWidget';

import MonthlyExpensesChart from '@/components/charts/MonthlyExpensesChart';
import SpeciesChart from '@/components/charts/SpeciesChart';
import WeightGrowthChart from '@/components/charts/WeightGrowthChart';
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
    animal: string;
    birth: number;
    weaning: number;
    one_year: number;
    current: number;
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
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchAllAnalytics = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await fetch('/api/analytics/all', {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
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
        };

        fetchAllAnalytics();
    }, []);

    if (loading) {
        return (
            <AppLayout breadcrumbs={[{ title: t('nav.analytics'), href: '/analytics' }]}>
                <Head title={t('analytics.title')} />
                <div className="py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center min-h-96">
                    <p className="text-muted-foreground">{t('common.loading')}</p>
                </div>
            </AppLayout>
        );
    }

    if (error) {
        return (
            <AppLayout breadcrumbs={[{ title: t('nav.analytics'), href: '/analytics' }]}>
                <Head title={t('analytics.title')} />
                <div className="py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center min-h-96">
                    <p className="text-amber-600">Error: {error}</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={[{ title: t('nav.analytics'), href: '/analytics' }]}>
            <Head title={t('analytics.title')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-8">
                
                <div>
                    <h1 className="text-3xl font-bold text-foreground">{t('analytics.title')}</h1>
                    <p className="text-muted-foreground mt-2">{t('analytics.description')}</p>
                </div>

                {/* Main Statistics */}
                <div>
                    <h2 className="text-2xl font-bold text-foreground mb-4">{t('analytics.general_statistics')}</h2>
                    <DashboardStatsWidget preloadedData={analyticsData?.dashboard_stats} />
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Species Distribution */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.species_distribution')}</h3>
                        <SpeciesChart preloadedData={analyticsData?.species_distribution} />
                    </div>

                    {/* Weight Growth */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.weight_growth')}</h3>
                        <WeightGrowthChart preloadedData={analyticsData?.weight_growth} />
                    </div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Cost Analysis */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.cost_analysis')}</h3>
                        <CostAnalysisChart preloadedData={analyticsData?.cost_analysis} />
                    </div>

                    {/* Monthly Expenses */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.monthly_expenses')}</h3>
                        <MonthlyExpensesChart preloadedData={analyticsData?.monthly_expenses} />
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
