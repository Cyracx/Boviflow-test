import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface WeightData {
    animal: string;
    birth: number;
    weaning: number;
    one_year: number;
    current: number;
}

export default function WeightGrowthChart() {
    const [data, setData] = useState<Array<{ animal_id: number; current_date: string; weight: number }>>([]);
    const [loading, setLoading] = useState(true);

    const fetchWeightData = async () => {
        try {
            const response = await fetch('/api/analytics/weight-growth');
            const result = await response.json();
            
            // Reformatear datos para que cada animal sea una serie
            const reformattedData = [
                { stage: 'Nacimiento', ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.birth;
                    return acc;
                }, {}) },
                { stage: 'Destete', ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.weaning;
                    return acc;
                }, {}) },
                { stage: 'Un Año', ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.one_year;
                    return acc;
                }, {}) },
                { stage: 'Actual', ...result.reduce((acc: Record<string, number>, item: WeightData) => {
                    acc[item.animal] = item.current;
                    return acc;
                }, {}) },
            ];
            
            setData(reformattedData);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching weight data:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await fetchWeightData();
        };
        loadData();
    }, []);

    if (loading) {
        return <div className="flex items-center justify-center h-64">Loading...</div>;
    }

    if (data.length === 0) {
        return <div className="flex items-center justify-center h-64 text-gray-500">No data available</div>;
    }

    // Professional colors for lines
    const colors = ['#3b82f6', '#6366f1', '#8b5cf6', '#64748b', '#475569', '#1e40af', '#1f2937', '#111827'];

    return (
        <div className="w-full h-96">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="stage" />
                    <YAxis label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft' }} />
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
