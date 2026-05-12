import { router } from '@inertiajs/react';
import { BarChart3, Users, Building2, Zap, ArrowRight } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AdminLayout from '@/layouts/admin-layout';

interface Farm {
    id: number;
    name: string;
    owner: string;
    status: string;
    plan: string;
    users_count: number;
    animals_count: number;
    created_at: string;
}

interface DashboardProps {
    stats: {
        total_farms: number;
        total_users: number;
        total_animals: number;
        active_farms: number;
        super_admins: number;
    };
    recentFarms: Farm[];
}

export default function AdminDashboard({ stats, recentFarms }: DashboardProps) {
    const { t } = useTranslation();

    const activePct =
        stats.total_farms > 0
            ? Math.round((stats.active_farms / stats.total_farms) * 100)
            : 0;

    return (
        <AdminLayout title={t('admin.dashboard')}>
            <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {/* Page heading */}
                <div className="flex items-end justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            {t('admin.dashboard')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t('admin.dashboard_desc')}
                        </p>        
                    </div>
                </div>

                {/* Metric cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="rounded-lg border border-border bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                {t('admin.total_farms')}
                            </span>
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground tabular-nums">
                            {stats.total_farms}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {t('admin.registered')}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                {t('admin.active_farms')}
                            </span>
                            <Zap className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground tabular-nums">
                            {stats.active_farms}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {activePct}% {t('admin.in_operation')}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                {t('admin.total_users')}
                            </span>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground tabular-nums">
                            {stats.total_users}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {t('admin.all_registered')}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                {t('admin.total_animals')}
                            </span>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground tabular-nums">
                            {stats.total_animals}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {t('admin.all_registered')}
                        </p>
                    </div>
                </div>

                {/* Recent farms */}
                <div className="rounded-lg border border-border bg-card">
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                        <h2 className="text-sm font-semibold text-foreground">
                            {t('admin.recent_farms')}
                        </h2>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.get('/admin/farms')}
                            className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                            {t('admin.farms')}
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                    </div>

                    {recentFarms.length === 0 ? (
                        <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                            {t('admin.no_farms')}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                            {t('admin.name')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                            {t('admin.owner')}
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                            {t('admin.status')}
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                            {t('admin.users_count')}
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                            {t('admin.animals_count')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {recentFarms.slice(0, 10).map((farm) => (
                                        <tr
                                            key={farm.id}
                                            className="transition-colors hover:bg-muted/40"
                                        >
                                            <td className="px-6 py-3.5 font-medium text-foreground">
                                                {farm.name}
                                            </td>
                                            <td className="px-6 py-3.5 text-muted-foreground">
                                                {farm.owner}
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <Badge
                                                    variant={
                                                        farm.status === 'active'
                                                            ? 'default'
                                                            : farm.status ===
                                                                'trial'
                                                              ? 'secondary'
                                                              : 'destructive'
                                                    }
                                                >
                                                    {farm.status === 'active'
                                                        ? t('admin.active')
                                                        : farm.status ===
                                                            'trial'
                                                          ? t('admin.trial')
                                                          : t(
                                                                'admin.suspended',
                                                            )}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-3.5 text-right text-muted-foreground tabular-nums">
                                                {farm.users_count ?? 0}
                                            </td>
                                            <td className="px-6 py-3.5 text-right text-muted-foreground tabular-nums">
                                                {farm.animals_count ?? 0}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
