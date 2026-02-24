import { Head } from '@inertiajs/react';
import React from 'react';
import CostAnalysisChart from '@/components/charts/CostAnalysisChart';
import DashboardStatsWidget from '@/components/charts/DashboardStatsWidget';

import MonthlyExpensesChart from '@/components/charts/MonthlyExpensesChart';
import SpeciesChart from '@/components/charts/SpeciesChart';
import WeightGrowthChart from '@/components/charts/WeightGrowthChart';
import AppLayout from '@/layouts/app-layout';
import { useTranslation } from '@/hooks/use-translation';

export default function Analytics() {
    const { t } = useTranslation();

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
                    <DashboardStatsWidget />
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Species Distribution */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.species_distribution')}</h3>
                        <SpeciesChart />
                    </div>

                    {/* Weight Growth */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.weight_growth')}</h3>
                        <WeightGrowthChart />
                    </div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Cost Analysis */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.cost_analysis')}</h3>
                        <CostAnalysisChart />
                    </div>

                    {/* Monthly Expenses */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('analytics.monthly_expenses')}</h3>
                        <MonthlyExpensesChart />
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
