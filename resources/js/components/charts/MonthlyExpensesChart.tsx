import { BarChart } from '@mui/x-charts/BarChart';
import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';

interface MonthlyData {
    time: string;
    health: number;
    feed: number;
}

interface MonthlyExpensesChartProps {
    preloadedData?: {
        months: string[];
        health_expenses: number[];
        feed_expenses: number[];
    };
}

export default function MonthlyExpensesChart({
    preloadedData,
}: MonthlyExpensesChartProps) {
    const { t } = useTranslation();
    const { colors } = useTheme();
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<MonthlyData[]>([]);

    const fetchMonthlyData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/monthly-expenses', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            const formattedData = result.months.map(
                (month: string, index: number) => ({
                    time: month,
                    health: result.health_expenses[index],
                    feed: result.feed_expenses[index],
                }),
            );

            setData(formattedData);
        } catch (error) {
            console.error('Error fetching monthly data:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (
            preloadedData &&
            preloadedData.months &&
            Array.isArray(preloadedData.months) &&
            preloadedData.months.length > 0
        ) {
            const formattedData = preloadedData.months.map(
                (month: string, index: number) => ({
                    time: month,
                    health: preloadedData.health_expenses[index],
                    feed: preloadedData.feed_expenses[index],
                }),
            );
            setData(formattedData);
            setLoading(false);
        } else if (!preloadedData) {
            void fetchMonthlyData();
        }
    }, [preloadedData, fetchMonthlyData]);

    if (loading) {
        return (
            <div className="flex h-80 items-center justify-center text-muted-foreground">
                {t('common.loading')}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-80 items-center justify-center text-red-500">
                {t('common.error')}: {error}
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex h-80 items-center justify-center text-muted-foreground">
                {t('common.no_data')}
            </div>
        );
    }

    const chartId = 'monthly-expenses-chart';
    const monthCategories = data.map((d) => d.time);
    const healthData = data.map((d) => d.health);
    const feedData = data.map((d) => d.feed);
    const totalHealth = healthData.reduce((a, b) => a + b, 0);
    const totalFeed = feedData.reduce((a, b) => a + b, 0);
    const totalExpenses = totalHealth + totalFeed;

    return (
        <div className="w-full space-y-6">
            <style>{`
                /* Tooltips globales */
                .MuiChartsTooltip-paper {
                    background-color: ${colors.background} !important;
                    border: 1px solid ${colors.gridLines} !important;
                    border-radius: 4px !important;
                    color: white !important;
                }
                .MuiChartsTooltip-paper * {
                    color: white !important;
                }
                .MuiChartsTooltip-paper text {
                    fill: white !important;
                }
                .MuiChartsTooltip-paper tspan {
                    fill: white !important;
                }
                /* Asegurarse de que los estilos en línea no sobrescriban */
                .MuiChartsTooltip-paper [style] {
                    color: white !important;
                    fill: white !important;
                }
                
                /* Leyendas del gráfico */
                #${chartId} text {
                    fill: ${colors.text} !important;
                }
                #${chartId} .MuiChartsAxis-bottom text,
                #${chartId} .MuiChartsAxis-left text {
                    fill: ${colors.text} !important;
                }
                #${chartId} .MuiChartsLabel-root,
                #${chartId} .MuiChartsLegend-label {
                    color: ${colors.text} !important;
                    fill: ${colors.text} !important;
                }
            `}</style>

            {/* Números grandes - Quick View */}
            <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                    <div className="text-sm text-muted-foreground">Salud</div>
                    <div className="mt-2 text-3xl font-bold text-red-600">
                        ${(totalHealth / 1000).toFixed(1)}k
                    </div>
                </div>
                <div className="text-center">
                    <div className="text-sm text-muted-foreground">
                        Alimentación
                    </div>
                    <div className="mt-2 text-3xl font-bold text-green-600">
                        ${(totalFeed / 1000).toFixed(1)}k
                    </div>
                </div>
                <div className="text-center">
                    <div className="text-sm text-muted-foreground">Total</div>
                    <div className="mt-2 text-3xl font-bold text-blue-600">
                        ${(totalExpenses / 1000).toFixed(1)}k
                    </div>
                </div>
            </div>

            {/* Gráfico limpio */}
            <div id={chartId} style={{ width: '100%', height: '280px' }}>
                <BarChart
                    series={[
                        {
                            data: healthData,
                            label: 'Salud',
                            color: '#dc2626',
                            stack: 'total',
                        },
                        {
                            data: feedData,
                            label: 'Alimentación',
                            color: '#16a34a',
                            stack: 'total',
                        },
                    ]}
                    xAxis={[{ scaleType: 'band', data: monthCategories }]}
                    margin={{ top: 10, right: 20, left: 50, bottom: 50 }}
                    slotProps={{
                        legend: {},
                    }}
                    sx={{}}
                />
            </div>
        </div>
    );
}
