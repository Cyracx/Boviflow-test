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
                    slotProps={{
                        legend: {
                            sx: {
                                '& .MuiChartsLegend-label': {
                                    color: colors.text + ' !important',
                                    fill: colors.text + ' !important',
                                },
                            },
                        },
                    }}
                    sx={{
                        '& .MuiChartsLegend-label': {
                            color: colors.text + ' !important',
                            fill: colors.text + ' !important',
                        },
                    }}
                />
            </div>
        </div>
    );
}
