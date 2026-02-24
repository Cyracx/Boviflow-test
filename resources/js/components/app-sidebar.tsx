import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Beef, Heart, Apple, Baby, Users, TrendingUp, FileText } from 'lucide-react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';
import AppLogo from './app-logo';
import { useTranslation } from '@/hooks/use-translation';

const getMainNavItems = (isAdmin: boolean, t: (key: string) => string): NavItem[] => {
    const items: NavItem[] = [
        {
            title: t('nav.dashboard'),
            href: dashboard(),
            icon: LayoutGrid,
        },
        {
            title: t('nav.livestock_inventory'),
            href: '/animals',
            icon: Beef,
        },
        {
            title: t('nav.health_records'),
            href: '/health-records',
            icon: Heart,
        },
        {
            title: t('nav.feed_tracking'),
            href: '/feed-records',
            icon: Apple,
        },
        {
            title: t('nav.reproductive_control'),
            href: '/reproductive-control',
            icon: Baby,
        },
        {
            title: t('nav.analytics'),
            href: '/analytics',
            icon: TrendingUp,
        },
        {
            title: t('nav.reports'),
            href: '/reports',
            icon: FileText,
        },
    ];

    if (isAdmin) {
        items.push({
            title: t('nav.user_management'),
            href: '/users',
            icon: Users,
        });
    }

    return items;
};

export function AppSidebar() {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const isAdmin = auth.user?.role === 'admin';
    const mainNavItems = getMainNavItems(isAdmin, t);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="group-data-[collapsible=icon]:h-12! group-data-[collapsible=icon]:w-12! group-data-[collapsible=icon]:justify-center">
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
