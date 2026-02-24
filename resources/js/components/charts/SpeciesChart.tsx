import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface SpeciesData {
    name: string;
    value: number;
}

const COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#64748b', '#475569'];

export default function SpeciesChart() {
    const [data, setData] = useState<SpeciesData[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchSpeciesData = async () => {
        try {
            const response = await fetch('/api/analytics/species-distribution');
            const result = await response.json();
            setData(result);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching species data:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await fetchSpeciesData();
        };
        loadData();
    }, []);

    if (loading) {
        return <div className="flex items-center justify-center h-64">Loading...</div>;
    }

    if (data.length === 0) {
        return <div className="flex items-center justify-center h-64 text-gray-500">No data available</div>;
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
                        formatter={(value) => [`${value} animals`, 'Total']}
                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
