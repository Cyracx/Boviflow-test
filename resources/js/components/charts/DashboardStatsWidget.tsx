import React, { useEffect, useState } from 'react';
import { Beef, TrendingUp, Heart, Utensils, CalendarDays, Package } from 'lucide-react';

interface DashboardStats {
    total_animals: number;
    active_animals: number;
    animals_by_status: Record<string, number>;
    animals_by_sex: Record<string, number>;
    total_health_costs: number;
    total_feed_costs: number;
    last_month_health_costs: number;
    last_month_feed_costs: number;
    avg_daily_weight_gain: number;
}

export default function DashboardStatsWidget() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/analytics/dashboard-stats');
            const result = await response.json();
            setStats(result);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            setLoading(false);
        }
    };
    useEffect(() => {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        fetchStats();
    }, []);
    if (loading || !stats) {
        return <div className="flex items-center justify-center h-32">Loading...</div>;
    }

    const statCards = [
        {
            title: 'Total Animals',
            value: stats.total_animals,
            icon: Beef,
        },
        {
            title: 'Active Animals',
            value: stats.active_animals,
            icon: TrendingUp,
        },
        {
            title: 'Medical Expenses (Total)',
            value: `$${stats.total_health_costs.toFixed(2)}`,
            icon: Heart,
        },
        {
            title: 'Food Expenses (Total)',
            value: `$${stats.total_feed_costs.toFixed(2)}`,
            icon: Utensils,
        },
        {
            title: 'Medical Expenses (Month)',
            value: `$${stats.last_month_health_costs.toFixed(2)}`,
            icon: CalendarDays,
        },
        {
            title: 'Food Expenses (Month)',
            value: `$${stats.last_month_feed_costs.toFixed(2)}`,
            icon: Package,
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {statCards.map((card, index) => {
                const IconComponent = card.icon;
                return (
                    <div key={index} className="rounded-lg border border-border p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                                <p className="text-3xl font-bold mt-2 text-foreground">{card.value}</p>
                            </div>
                            <IconComponent className="h-8 w-8 shrink-0 text-muted-foreground opacity-50" />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
