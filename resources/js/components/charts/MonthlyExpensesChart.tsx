import React, { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTranslation } from '@/hooks/use-translation';

interface MonthlyData {
    month: string;
    health_expenses: number;
    feed_expenses: number;
}

interface MonthlyExpensesChartProps {
    preloadedData?: {
        months: string[];
        health_expenses: number[];
        feed_expenses: number[];
    };
}

export default function MonthlyExpensesChart({ preloadedData }: MonthlyExpensesChartProps) {
    const { t } = useTranslation();
    const [data, setData] = useState<MonthlyData[]>([]);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);
    const [chartType, setChartType] = useState<'bar' | 'line'>('bar');

    const fetchMonthlyData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/monthly-expenses', {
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
            
            const formattedData = result.months.map((month: string, index: number) => ({
                month,
                health_expenses: result.health_expenses[index],
                feed_expenses: result.feed_expenses[index],
            }));
            
            setData(formattedData);
        } catch (error) {
            console.error('Error fetching monthly data:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (preloadedData && preloadedData.months && Array.isArray(preloadedData.months) && preloadedData.months.length > 0) {
            const formattedData = preloadedData.months.map((month: string, index: number) => ({
                month,
                health_expenses: preloadedData.health_expenses[index],
                feed_expenses: preloadedData.feed_expenses[index],
            }));
            setData(formattedData);
            setLoading(false);
        } else if (!preloadedData) {
            fetchMonthlyData();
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
        <div className="w-full">
            <div className="mb-4 flex justify-end gap-2">
                <button
                    onClick={() => setChartType('bar')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        chartType === 'bar'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                >
                    {t('analytics.bar')}
                </button>
                <button
                    onClick={() => setChartType('line')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        chartType === 'line'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                >
                    {t('analytics.line')}
                </button>
            </div>
            
            <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                    {chartType === 'bar' ? (
                        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="month" />
                            <YAxis label={{ value: `${t('analytics.expenses')} ($)`, angle: -90, position: 'insideLeft' }} />
                            <Tooltip
                                formatter={(value?: string | number) => `$${Number(value ?? 0).toFixed(2)}`}
                                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Legend />
                            <Bar dataKey="health_expenses" fill="#3b82f6" name={t('dashboard.health_costs')} radius={[8, 8, 0, 0]} />
                            <Bar dataKey="feed_expenses" fill="#6366f1" name={t('dashboard.feed_costs')} radius={[8, 8, 0, 0]} />
                        </BarChart>
                    ) : (
                        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="month" />
                            <YAxis label={{ value: `${t('analytics.expenses')} ($)`, angle: -90, position: 'insideLeft' }} />
                            <Tooltip
                                formatter={(value?: string | number) => `$${Number(value ?? 0).toFixed(2)}`}
                                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="health_expenses" stroke="#3b82f6" name={t('dashboard.health_costs')} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="feed_expenses" stroke="#6366f1" name={t('dashboard.feed_costs')} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>
    );
}
