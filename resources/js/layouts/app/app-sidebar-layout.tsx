import { usePage, router } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react'; 
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const impersonation = (usePage().props as Record<string, unknown>)
        .impersonation as {
        active: boolean;
        farm_name: string;
        farm_id: number;
    } | null;

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                {impersonation?.active && (
                    <div className="flex items-center justify-between gap-3 bg-amber-500 px-4 py-2 text-sm font-medium text-amber-950">
                        <span className="flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 shrink-0" />
                            Estás viendo como cliente de{' '}
                            <strong>{impersonation.farm_name}</strong>
                        </span>
                        <button
                            onClick={() =>
                                router.post(
                                    '/admin/impersonate/leave',
                                    {},
                                    { preserveState: false },
                                )
                            }
                            className="shrink-0 rounded bg-amber-950/20 px-3 py-1 text-xs font-semibold hover:bg-amber-950/30"
                        >
                            Volver al panel admin
                        </button>
                    </div>
                )}
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
        </AppShell>
    );
}
