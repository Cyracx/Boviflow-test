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
import { formatCurrency } from '@/utils/format-number';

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
    const [data, setData] = useState<CostData[]>([]);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);

    const fetchCostData = async () => {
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
            setData(Array.isArray(result) ? result : []);
        } catch (error) {
            console.error('Error fetching cost data:', error);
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
            setData(preloadedData);
            setLoading(false);
        } else if (!preloadedData) {
            fetchCostData();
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
            <div className="flex h-64 items-center justify-center text-red-500">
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

    const formattedData = data.map((item) => ({
        ...item,
        health_costs: parseFloat(item.health_costs.toString()),
        feed_costs: parseFloat(item.feed_costs.toString()),
        total_cost: parseFloat(item.total_cost.toString()),
    }));

    return (
        <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                    data={formattedData}
                    margin={{ top: 20, right: 30, left: 60, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                        dataKey="ear_number"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                    />
                    <YAxis
                        tickFormatter={(value) => formatCurrency(value, 0)}
                        width={60}
                    />
                    <Tooltip
                        formatter={(value?: string | number) =>
                            formatCurrency(value ?? 0)
                        }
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
                        dataKey="health_costs"
                        fill="#dc2626"
                        name={t('dashboard.health_costs')}
                        radius={[8, 8, 0, 0]}
                    />
                    <Bar
                        dataKey="feed_costs"
                        fill="#16a34a"
                        name={t('dashboard.feed_costs')}
                        radius={[8, 8, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
