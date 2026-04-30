import React, { useEffect, useState } from 'react';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Legend,
    Tooltip,
} from 'recharts';
import { useTranslation } from '@/hooks/use-translation';
import { formatNumber } from '@/utils/format-number';

interface SpeciesData {
    name: string;
    value: number;
}

interface SpeciesChartProps {
    preloadedData?: SpeciesData[];
}

const COLORS = ['#0ea5e9', '#dc2626', '#16a34a', '#ea580c', '#7c3aed'];

export default function SpeciesChart({ preloadedData }: SpeciesChartProps) {
    const { t } = useTranslation();
    const [data, setData] = useState<SpeciesData[]>([]);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);

    const translateSpeciesName = (name: string): string => {
        const translations: Record<string, string> = {
            female: 'Hembra',
            females: 'Hembras',
            male: 'Macho',
            males: 'Machos',
            cattle: 'Ganado',
            sheep: 'Oveja',
            goat: 'Cabra',
            pig: 'Cerdo',
            horse: 'Caballo',
            chicken: 'Gallina',
            other: 'Otro',
        };
        return translations[name.toLowerCase()] || name;
    };

    const fetchSpeciesData = async () => {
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
            const translatedData = preloadedData.map((item: SpeciesData) => ({
                ...item,
                name: translateSpeciesName(item.name),
            }));
            setData(translatedData);
            setLoading(false);
        } else if (!preloadedData) {
            fetchSpeciesData();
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
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) =>
                            `${entry.name}: ${formatNumber(entry.value, 0)}`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                            />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={(value) => [
                            `${formatNumber(value, 0)} ${t('dashboard.heads')}`,
                            'Total',
                        ]}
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
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
