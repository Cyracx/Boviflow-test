import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTranslation } from '@/hooks/use-translation';

interface WeightData {
    animal: string;
    birth: number;
    weaning: number;
    one_year: number;
    current: number;
}

interface WeightGrowthChartProps {
    preloadedData?: WeightData[];
}

export default function WeightGrowthChart({ preloadedData }: WeightGrowthChartProps) {
    const { t } = useTranslation();
    const [data, setData] = useState<Array<{ animal_id: number; current_date: string; weight: number }>>([]);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);

    const fetchWeightData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/weight-growth', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            // Reformatear datos para que cada animal sea una serie
            const reformattedData = [
                { stage: t('analytics.birth'), ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.birth;
                    return acc;
                }, {}) },
                { stage: t('analytics.weaning'), ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.weaning;
                    return acc;
                }, {}) },
                { stage: t('analytics.one_year'), ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.one_year;
                    return acc;
                }, {}) },
                { stage: t('analytics.current'), ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.current;
                    return acc;
                }, {}) },
            ];
            
            setData(reformattedData);
        } catch (error) {
            console.error('Error fetching weight data:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (preloadedData && Array.isArray(preloadedData) && preloadedData.length > 0) {
            // Reformatear datos precargados para que cada animal sea una serie
            const reformattedData = [
                { stage: t('analytics.birth'), ...preloadedData.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.birth;
                    return acc;
                }, {}) },
                { stage: t('analytics.weaning'), ...preloadedData.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.weaning;
                    return acc;
                }, {}) },
                { stage: t('analytics.one_year'), ...preloadedData.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.one_year;
                    return acc;
                }, {}) },
                { stage: t('analytics.current'), ...preloadedData.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.current;
                    return acc;
                }, {}) },
            ];
            setData(reformattedData);
            setLoading(false);
        } else if (!preloadedData) {
            fetchWeightData();
        }
    }, [preloadedData, t]);

    if (loading) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">{t('common.loading')}</div>;
    }

    if (error) {
        return <div className="flex items-center justify-center h-64 text-amber-600">Error: {error}</div>;
    }

    if (data.length === 0) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">{t('analytics.no_data')}</div>;
    }

    // Professional colors for lines
    const colors = ['#3b82f6', '#6366f1', '#8b5cf6', '#64748b', '#475569', '#1e40af', '#1f2937', '#111827'];

    return (
        <div className="w-full h-96">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="stage" />
                    <YAxis label={{ value: `${t('dashboard.weight')} (kg)`, angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                        formatter={(value?: string | number) => `${Number(value ?? 0).toFixed(2)} kg`}
                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend />
                    {Object.keys(data[0] || {})
                        .filter(key => key !== 'stage')
                        .map((animal, index) => (
                            <Line
                                key={animal}
                                type="monotone"
                                dataKey={animal}
                                stroke={colors[index % colors.length]}
                                strokeWidth={2.5}
                                connectNulls
                                name={animal}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                        ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
