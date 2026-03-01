import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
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

export default function CostAnalysisChart({ preloadedData }: CostAnalysisChartProps) {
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
                    'Accept': 'application/json',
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
        if (preloadedData && Array.isArray(preloadedData) && preloadedData.length > 0) {
            setData(preloadedData);
            setLoading(false);
        } else if (!preloadedData) {
            fetchCostData();
        }
    }, [preloadedData]);

    if (loading) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">{t('common.loading')}</div>;
    }

    if (error) {
        return <div className="flex items-center justify-center h-64 text-red-500">Error: {error}</div>;
    }

    if (data.length === 0) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">{t('analytics.no_data')}</div>;
    }

    const formattedData = data.map(item => ({
        ...item,
        health_costs: parseFloat(item.health_costs.toString()),
        feed_costs: parseFloat(item.feed_costs.toString()),
        total_cost: parseFloat(item.total_cost.toString()),
    }));

    return (
        <div className="w-full h-96">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                        dataKey="ear_number" 
                        angle={-45} 
                        textAnchor="end" 
                        height={80}
                    />
                    <YAxis label={{ value: `${t('analytics.cost')} ($)`, angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                        formatter={(value?: string | number) => `$${Number(value ?? 0).toFixed(2)}`}
                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend />
                    <Bar dataKey="health_costs" fill="#3b82f6" name={t('dashboard.health_costs')} radius={[8, 8, 0, 0]} />
                    <Bar dataKey="feed_costs" fill="#6366f1" name={t('dashboard.feed_costs')} radius={[8, 8, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
