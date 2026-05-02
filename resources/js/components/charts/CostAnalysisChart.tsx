import { BarChart } from '@mui/x-charts/BarChart';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { useTheme } from '@/hooks/use-theme';

const formatCurrency = (value: number) => {
    return `$${value.toFixed(2)}`;
};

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
    const { isDark, colors } = useTheme();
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
                    fill: ${colors.text} !important;
                }
                #${chartId} .MuiChartsAxis-bottom text,
                #${chartId} .MuiChartsAxis-left text {
                    fill: ${colors.text} !important;
                }
                #${chartId} .MuiChartsLegend-root text {
                    fill: ${colors.text} !important;
                }
            `}</style>
            <div className="mb-3 flex flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-2">
                    <div className="h-2 w-4 bg-red-600" />
                    <span style={{ color: colors.text }}>
                        {t('analytics.health_costs')}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-4 bg-green-600" />
                    <span style={{ color: colors.text }}>
                        {t('analytics.feed_costs')}
                    </span>
                </div>
            </div>
            <div id={chartId} style={{ width: '100%', height: '350px' }}>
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
                    margin={{ top: 20, right: 30, left: 60, bottom: 80 }}
                    slotProps={{
                        legend: {},
                        tooltip: {
                            contentStyle: {
                                backgroundColor: colors.background,
                                border: `1px solid ${colors.gridLines}`,
                                borderRadius: '4px',
                            },
                            formatter: (value: any, context: any) => {
                                if (
                                    context.dataIndex === undefined ||
                                    context.series === undefined
                                )
                                    return '';
                                const seriesName =
                                    context.series === 'Salud'
                                        ? 'Salud'
                                        : 'Alimentación';
                                return `${seriesName} $${Number(value)
                                    .toFixed(0)
                                    .replace(
                                        /\B(?=(\d{3})+(?!\d))/g,
                                        ',',
                                    )} MXN`;
                            },
                        },
                    }}
                />
            </div>
        </div>
    );
}
