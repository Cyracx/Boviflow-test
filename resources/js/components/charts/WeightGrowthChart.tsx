import React, { useEffect, useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { useTranslation } from '@/hooks/use-translation';
import { formatWeight } from '@/utils/format-number';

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

interface ChartDataPoint {
    name: string;
    weight: number;
    date?: string;
    animal_id?: string;
}

interface WeightGrowthChartProps {
    preloadedData?: WeightData[];
}

export default function WeightGrowthChart({
    preloadedData,
}: WeightGrowthChartProps) {
    const { t } = useTranslation();
    const [data, setData] = useState<ChartDataPoint[]>([]);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);

    const transformData = (items: WeightData[]): ChartDataPoint[] => {
        return items
            .slice(0, 15)
            .map((item) => {
                const date = item.current_weight_date
                    ? new Date(item.current_weight_date).toLocaleDateString(
                          'es-ES',
                      )
                    : item.birth_date
                      ? new Date(item.birth_date).toLocaleDateString('es-ES')
                      : '';
                return {
                    name: item.animal || item.ear_number || 'Unknown',
                    weight:
                        Number(item.current || item.current_weight || 0) || 0,
                    date,
                    animal_id: item.ear_number,
                };
            })
            .filter((item) => item.weight > 0);
    };

    const fetchWeightData = async () => {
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
            const transformed = transformData(
                Array.isArray(result) ? result : [],
            );
            setData(transformed);
        } catch (error) {
            console.error('Error fetching weight data:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (
            preloadedData &&
            Array.isArray(preloadedData) &&
            preloadedData.length > 0
        ) {
            const transformed = transformData(preloadedData);
            setData(transformed);
            setLoading(false);
        } else if (!preloadedData) {
            fetchWeightData();
        }
    }, [preloadedData]);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center text-muted-foreground">
                {t('common.loading')}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-64 items-center justify-center text-amber-600">
                Error: {error}
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center text-muted-foreground">
                {t('analytics.no_data')}
            </div>
        );
    }

    return (
        <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                    data={data}
                    margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                        dataKey="name"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        tick={{ fontSize: 11 }}
                    />
                    <YAxis width={60} />
                    <Tooltip
                        formatter={(value?: string | number) =>
                            formatWeight(value ?? 0)
                        }
                        labelFormatter={(label, payload) => {
                            if (payload && payload.length > 0) {
                                const data = payload[0]
                                    .payload as ChartDataPoint;
                                return `${data.name}${data.date ? ` (${data.date})` : ''}`;
                            }
                            return String(label);
                        }}
                        labelStyle={{ color: '#000000' }}
                        wrapperStyle={{
                            outline: 'none',
                            border: 'none',
                            zIndex: 9999,
                        }}
                        contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                        }}
                    />
                    <Legend />
                    <Bar
                        dataKey="weight"
                        fill="#0ea5e9"
                        name={t('analytics.current_weight')}
                        radius={[8, 8, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
