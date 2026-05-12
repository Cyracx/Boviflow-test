import { Head, router } from '@inertiajs/react';
import {
    LayoutGrid,
    Building2,
    Activity,
    ChevronLeft,
    ShieldCheck,
} from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/hooks/use-translation';
import type { BreadcrumbItem } from '@/types';

interface AdminLayoutProps {
    children: React.ReactNode;
    title?: string;
    breadcrumbs?: BreadcrumbItem[];
}

const getNavItems = (t: (key: string) => string) => [
    { title: t('admin.dashboard'), href: '/admin', icon: LayoutGrid },
    { title: t('admin.farms'), href: '/admin/farms', icon: Building2 },
    { title: t('admin.logs'), href: '/admin/logs', icon: Activity },
];

export default function AdminLayout({
    children,
    title,
    breadcrumbs = [],
}: AdminLayoutProps) {
    const { isCurrentUrl } = useCurrentUrl();
    const { t } = useTranslation();

    const adminNavItems = getNavItems(t);
    const currentTab =
        adminNavItems.find((item) => isCurrentUrl(item.href))?.href || '/admin';

    return (
        <>
            <Head
                title={`${title ? `${title} - ` : ''}${t('admin.title')}`}
            />
            <div className="min-h-screen bg-background">
                {/* Top bar */}
                <div className="border-b border-border bg-card">
                    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
                        <div className="flex h-14 items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.get('/')}
                                className="shrink-0 gap-1.5 text-muted-foreground hover:text-foreground"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                {t('admin.back')}
                            </Button>

                            <div className="mx-2 h-5 w-px bg-border" />

                            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                                {t('admin.title')}
                            </div>

                            {breadcrumbs.length > 0 && (
                                <>
                                    <div className="mx-2 h-5 w-px bg-border" />
                                    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                        {breadcrumbs.map((crumb, i) => (
                                            <React.Fragment key={i}>
                                                {i > 0 && <span>/</span>}
                                                <span
                                                    className={
                                                        i ===
                                                        breadcrumbs.length - 1
                                                            ? 'text-foreground'
                                                            : ''
                                                    }
                                                >
                                                    {crumb.title}
                                                </span>
                                            </React.Fragment>
                                        ))}
                                    </nav>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Nav tabs */}
                <div className="border-b border-border bg-background">
                    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
                        <nav
                            className="flex gap-0"
                            aria-label="Admin navigation"
                        >
                            {adminNavItems.map((item) => {
                                const Icon = item.icon;
                                const active = currentTab === item.href;
                                return (
                                    <button
                                        key={item.href}
                                        onClick={() => router.get(item.href)}
                                        className={[
                                            'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
                                            active
                                                ? 'border-foreground text-foreground'
                                                : 'border-transparent text-muted-foreground hover:text-foreground',
                                        ].join(' ')}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {item.title}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Content */}
                <div className="mx-auto max-w-screen-2xl overflow-x-hidden">
                    {children}
                </div>
            </div>
        </>
    );
}
