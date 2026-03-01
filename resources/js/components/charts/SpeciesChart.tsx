import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useTranslation } from '@/hooks/use-translation';

interface SpeciesData {
    name: string;
    value: number;
}

interface SpeciesChartProps {
    preloadedData?: SpeciesData[];
}

const COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#64748b', '#475569'];

export default function SpeciesChart({ preloadedData }: SpeciesChartProps) {
    const { t } = useTranslation();
    const [data, setData] = useState<SpeciesData[]>([]);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);

    const fetchSpeciesData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/species-distribution', {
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
            console.error('Error fetching species data:', error);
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
            fetchSpeciesData();
        }
    }, [preloadedData]);

    if (loading) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">{t('common.loading')}</div>;
    }

    if (error) {
        return <div className="flex items-center justify-center h-64 text-amber-600">Error: {error}</div>;
    }

    if (data.length === 0) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">{t('analytics.no_data')}</div>;
    }

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.name}: ${entry.value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={(value) => [`${value} ${t('dashboard.heads')}`, 'Total']}
                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
