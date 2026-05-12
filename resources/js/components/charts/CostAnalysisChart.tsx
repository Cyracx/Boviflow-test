import { BarChart } from '@mui/x-charts/BarChart';
import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';

interface CostData {
    ear_number: string;
    health_costs: number;
    feed_costs: number;
    total_cost: number;
}

interface CostAnalysisChartProps {
    preloadedData?: CostData[];
}

export default function CostAnalysisChart({
    preloadedData,
}: CostAnalysisChartProps) {
    const { t } = useTranslation();
    const { colors } = useTheme();
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<CostData[]>([]);

    const fetchCostData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/cost-analysis', {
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
            setData(Array.isArray(result) ? result.slice(0, 15) : []);
        } catch (error) {
            console.error('Error fetching cost data:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (
            preloadedData &&
            Array.isArray(preloadedData) &&
            preloadedData.length > 0
        ) {
            setData(preloadedData.slice(0, 15));
            setLoading(false);
        } else if (!preloadedData) {
            void fetchCostData();
        }
    }, [preloadedData, fetchCostData]);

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

    const chartData = data.map((item) => ({
        ear_number: item.ear_number,
        Salud: item.health_costs,
        Alimentación: item.feed_costs,
    }));

    const chartId = 'cost-analysis-chart';

    return (
        <div className="w-full">
            <style>{`
                #${chartId} text {
                    fill: var(--foreground) !important;
                }
                #${chartId} .MuiChartsLegend-label {
                    fill: var(--foreground) !important;
                }
                .MuiChartsTooltip-paper {
                    background-color: ${colors.tooltipBg} !important;
                    border: 1px solid ${colors.gridLines} !important;
                    border-radius: 6px !important;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1) !important;
                }
                .MuiChartsTooltip-paper td,
                .MuiChartsTooltip-paper th,
                .MuiChartsTooltip-paper span:not(.MuiChartsTooltip-mark) {
                    color: ${colors.tooltipText} !important;
                }
            `}</style>
            <div id={chartId} style={{ width: '100%', height: '280px' }}>
                <BarChart
                    series={[
                        {
                            dataKey: 'Salud',
                            label: t('analytics.health_label'),
                            color: '#dc2626',
                        },
                        {
                            dataKey: 'Alimentación',
                            label: t('analytics.feed_label'),
                            color: '#16a34a',
                        },
                    ]}
                    dataset={chartData}
                    xAxis={[{ scaleType: 'band', dataKey: 'ear_number' }]}
                    margin={{ top: 10, right: 20, left: 50, bottom: 80 }}
                    sx={{
                        '& .MuiChartsLegend-label': {
                            fill: 'var(--foreground)',
                        },
                        '& .MuiChartsAxis-tickLabel': {
                            fill: 'var(--foreground)',
                        },
                    }}
                />
            </div>
        </div>
    );
}
