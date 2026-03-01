import { Beef, TrendingUp, Heart, Utensils, CalendarDays} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';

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

interface DashboardStatsWidgetProps {
    preloadedData?: DashboardStats;
}

export default function DashboardStatsWidget({ preloadedData }: DashboardStatsWidgetProps) {
    const { t } = useTranslation();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/dashboard-stats', {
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
            
            // Check if we have valid data
            if (result && typeof result === 'object') {
                setStats(result as DashboardStats);
            } else {
                // Return default values on empty response
                setStats({
                    total_animals: 0,
                    active_animals: 0,
                    animals_by_status: {},
                    animals_by_sex: {},
                    total_health_costs: 0,
                    total_feed_costs: 0,
                    last_month_health_costs: 0,
                    last_month_feed_costs: 0,
                    avg_daily_weight_gain: 0,
                });
            }
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
            // Set default empty stats
            setStats({
                total_animals: 0,
                active_animals: 0,
                animals_by_status: {},
                animals_by_sex: {},
                total_health_costs: 0,
                total_feed_costs: 0,
                last_month_health_costs: 0,
                last_month_feed_costs: 0,
                avg_daily_weight_gain: 0,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (preloadedData && typeof preloadedData === 'object') {
            setStats(preloadedData as DashboardStats);
            setLoading(false);
        } else if (!preloadedData) {
            fetchStats();
        }
    }, [preloadedData]);

    if (loading) {
        return <div className="flex items-center justify-center h-32 text-muted-foreground">{t('common.loading')}</div>;
    }

    if (error) {
        return <div className="flex items-center justify-center h-32 text-amber-600">Error: {error}</div>;
    }

    if (!stats) {
        return <div className="flex items-center justify-center h-32 text-muted-foreground">{t('common.error')}</div>;
    }

    const statCards = [
        {
            title: t('dashboard.total_animals'),
            value: stats.total_animals,
            icon: Beef,
        },
        {
            title: t('dashboard.active_animals'),
            value: stats.active_animals,
            icon: TrendingUp,
        },
        {
            title: t('dashboard.total_investment'),
            value: `$${(stats.total_health_costs + stats.total_feed_costs).toFixed(2)}`,
            icon: Heart,
        },
        {
            title: t('dashboard.health_costs'),
            value: `$${stats.total_health_costs.toFixed(2)}`,
            icon: Heart,
        },
        {
            title: t('dashboard.feed_costs'),
            value: `$${stats.total_feed_costs.toFixed(2)}`,
            icon: Utensils,
        },
        {
            title: t('dashboard.monthly_health_costs'),
            value: `$${stats.last_month_health_costs.toFixed(2)}`,
            icon: CalendarDays,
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
