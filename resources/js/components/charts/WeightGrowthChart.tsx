import { BarChart } from '@mui/x-charts/BarChart';
import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';

interface WeightData {
    animal?: string;
    ear_number?: string;
    birth?: number;
    weaning?: number;
    one_year?: number;
    current?: number;
    current_weight?: number;
    birth_date?: string;
    current_weight_date?: string;
}

interface StageData {
    stage: string;
    avg: number;
    min: number;
    max: number;
}

interface WeightGrowthChartProps {
    preloadedData?: WeightData[];
}

export default function WeightGrowthChart({
    preloadedData,
}: WeightGrowthChartProps) {
    const { t } = useTranslation();
    const { colors } = useTheme();
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<StageData[]>([]);

    const calculateStageStatistics = (items: WeightData[]): StageData[] => {
        const stages = [
            { key: 'birth', label: t('analytics.birth') },
            { key: 'weaning', label: t('analytics.weaning') },
            { key: 'one_year', label: t('analytics.one_year') },
            { key: 'current', label: t('analytics.current') },
        ];

        return stages
            .map((stage) => {
                const values = items
                    .map((item) => {
                        const key = stage.key as keyof WeightData;
                        const weight = Number(item[key] || 0);
                        return weight > 0 ? weight : null;
                    })
                    .filter((v): v is number => v !== null);

                if (values.length === 0)
                    return {
                        stage: stage.label,
                        avg: 0,
                        min: 0,
                        max: 0,
                    };

                const sorted = values.sort((a, b) => a - b);
                const avg = values.reduce((a, b) => a + b, 0) / values.length;
                const min = sorted[0];
                const max = sorted[sorted.length - 1];

                return {
                    stage: stage.label,
                    avg: Math.round(avg * 10) / 10,
                    min: Math.round(min * 10) / 10,
                    max: Math.round(max * 10) / 10,
                };
            })
            .filter((s) => s.avg > 0);
    };

    const fetchWeightData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/weight-growth', {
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
            const statistics = calculateStageStatistics(
                Array.isArray(result) ? result : [],
            );
            setData(statistics);
        } catch (error) {
            console.error('Error fetching weight data:', error);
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
            const statistics = calculateStageStatistics(preloadedData);
            setData(statistics);
            setLoading(false);
        } else if (!preloadedData) {
            void fetchWeightData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preloadedData, fetchWeightData]);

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

    const chartId = 'weight-growth-chart';
    const categories = data.map((d) => d.stage);
    const avgValues = data.map((d) => d.avg);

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
            `}</style>

            {/* Gráfico limpio */}
            <div id={chartId} style={{ width: '100%', height: '280px' }}>
                <BarChart
                    series={[
                        {
                            data: avgValues,
                            label: 'Peso (kg)',
                            color: '#2962FF',
                        },
                    ]}
                    xAxis={[{ scaleType: 'band', data: categories }]}
                    margin={{ top: 10, right: 20, left: 50, bottom: 50 }}
                    slotProps={{
                        legend: {},
                    }}
                    sx={{
                        '.MuiChartsLegend-root': {
                            display: 'none !important',
                        },
                    }}
                />
            </div>

            {/* Números grandes - Quick View - Responsivo */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                {data.map((stage, idx) => (
                    <div
                        key={idx}
                        className="rounded-lg p-2 sm:p-3"
                        style={{ backgroundColor: colors.background }}
                    >
                        <div className="truncate text-xs font-medium text-muted-foreground">
                            {stage.stage}
                        </div>
                        <div className="mt-2 text-xl font-bold text-blue-600 sm:text-2xl">
                            {stage.avg.toFixed(0)}
                        </div>
                        <div className="text-xs text-muted-foreground">kg</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
