import { PieChart } from '@mui/x-charts/PieChart';
import React, { useCallback, useEffect, useState, useRef } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { useTheme } from '@/hooks/use-theme';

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
    const chartContainerRef = useRef<HTMLDivElement>(null);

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
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preloadedData, fetchSpeciesData]);

    useEffect(() => {
        if (chartContainerRef.current) {
            // Actualizar elementos SVG text
            const svgTexts = chartContainerRef.current.querySelectorAll('text');
            svgTexts.forEach((text) => {
                text.style.fill = colors.text;
                text.setAttribute('fill', colors.text);
            });

            // Actualizar spans de la leyenda (MuiChartsLegend-label)
            const legendSpans = chartContainerRef.current.querySelectorAll(
                'span.MuiChartsLegend-label',
            );
            legendSpans.forEach((span) => {
                span.style.color = colors.text;
                span.style.fill = colors.text;
            });
        }
    }, [colors]);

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
    const colors_palette = [
        'rgba(100, 181, 246, 0.7)',
        'rgba(244, 143, 177, 0.7)',
    ];

    return (
        <div className="w-full">
            <style>{`
                #${chartId} text {
                    fill: ${colors.text} !important;
                    color: ${colors.text} !important;
                }
                #${chartId} span.MuiChartsLegend-label {
                    color: ${colors.text} !important;
                    fill: ${colors.text} !important;
                }
                /* Tooltip */
                .MuiTooltip-popper .MuiTooltip-tooltip {
                    background-color: ${colors.background} !important;
                    color: #000000 !important;
                    border: 1px solid ${colors.gridLines} !important;
                }
            `}</style>
            <div
                ref={chartContainerRef}
                id={chartId}
                style={{ width: '100%', height: '350px', color: colors.text }}
            >
                <PieChart
                    series={[
                        {
                            data: data.map((item, index) => ({
                                id: `species-${index}`,
                                value: item.value,
                                label: `${item.name} (${item.value})`,
                            })),
                            highlightScope: {
                                faded: 'global',
                                highlighted: 'item',
                            },
                            faded: {
                                additionalRadius: -30,
                                color: 'gray',
                            },
                            colors: colors_palette,
                        },
                    ]}
                    margin={{ top: 50, right: 50, bottom: 50, left: 50 }}
                    slotProps={{
                        legend: {
                            hidden: false,
                            direction: 'row',
                            position: {
                                vertical: 'bottom',
                                horizontal: 'middle',
                            },
                        },
                        tooltip: {
                            contentStyle: {
                                backgroundColor: colors.background,
                                border: `1px solid ${colors.gridLines}`,
                                borderRadius: '4px',
                            },
                        },
                    }}
                />
            </div>
        </div>
    );
}
