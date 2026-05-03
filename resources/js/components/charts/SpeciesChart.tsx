import { PieChart } from '@mui/x-charts/PieChart';
import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';

interface SpeciesData {
    name: string;
    value: number;
}

interface SpeciesChartProps {
    preloadedData?: SpeciesData[];
}

export default function SpeciesChart({ preloadedData }: SpeciesChartProps) {
    const { t } = useTranslation();
    const { colors } = useTheme();
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<SpeciesData[]>([]);

    const translateSpeciesName = (name: string): string => {
        const translations: Record<string, string> = {
            female: 'Hembras',
            females: 'Hembras',
            male: 'Machos',
            males: 'Machos',
            M: 'Machos',
            F: 'Hembras',
        };
        return translations[name.toLowerCase()] || name;
    };

    const fetchSpeciesData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch(
                '/api/analytics/species-distribution',
                {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            const translatedData = Array.isArray(result)
                ? result.map((item: SpeciesData) => ({
                      ...item,
                      name: translateSpeciesName(item.name),
                  }))
                : [];

            setData(translatedData);
        } catch (error) {
            console.error('Error fetching species data:', error);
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
            const translatedData = preloadedData.map((item: SpeciesData) => ({
                ...item,
                name: translateSpeciesName(item.name),
            }));
            setData(translatedData);
            setLoading(false);
        } else if (!preloadedData) {
            void fetchSpeciesData();
        }
    }, [preloadedData, fetchSpeciesData]);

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

    const chartId = 'species-distribution-chart';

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
                #${chartId} .MuiChartsLabel-root,
                #${chartId} .MuiChartsLegend-label {
                    color: ${colors.text} !important;
                    fill: ${colors.text} !important;
                }
            `}</style>
            <div id={chartId} style={{ width: '100%', height: '280px' }}>
                <PieChart
                    series={[
                        {
                            data: data.map((item, index) => ({
                                id: `species-${index}`,
                                value: item.value,
                                label: item.name,
                            })),
                            highlightScope: {
                                fade: 'global',
                                highlight: 'item',
                            },
                        },
                    ]}
                    margin={{ top: 20, right: 20, bottom: 40, left: 20 }}
                    slotProps={{
                        legend: {},
                    }}
                    sx={{}}
                />
            </div>
        </div>
    );
}
