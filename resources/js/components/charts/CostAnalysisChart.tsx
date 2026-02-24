import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CostData {
    ear_number: string;
    health_costs: number;
    feed_costs: number;
    total_cost: number;
}

export default function CostAnalysisChart() {
    const [data, setData] = useState<CostData[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCostData = async () => {
        try {
            const response = await fetch('/api/analytics/cost-analysis');
            const result = await response.json();
            setData(result);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching cost data:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await fetchCostData();
        };
        loadData();
    }, []);

    if (loading) {
        return <div className="flex items-center justify-center h-64">Loading...</div>;
    }

    if (data.length === 0) {
        return <div className="flex items-center justify-center h-64 text-gray-500">No data available</div>;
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
                    <YAxis label={{ value: 'Cost ($)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                        formatter={(value?: string | number) => `$${Number(value ?? 0).toFixed(2)}`}
                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend />
                    <Bar dataKey="health_costs" fill="#3b82f6" name="Medical Expenses" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="feed_costs" fill="#6366f1" name="Food Expenses" radius={[8, 8, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
