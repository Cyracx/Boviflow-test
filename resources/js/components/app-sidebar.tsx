import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid,
    Beef,
    Heart,
    Apple,
    Baby,
    Users,
    TrendingUp,
    FileText,
    Calendar,
    TreePine,
    Package,
    Pill,
    BarChart3,
    Settings,
    AlertTriangle,
} from 'lucide-react';

function CowIcon({ className }: { className?: string }) {
    return (
        <img
            src="/images/cow.svg"
            alt=""
            className={`${className} object-contain dark:invert`}
        />
    );
}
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
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import type { NavGroup } from '@/types';
import AppLogo from './app-logo';

const getNavGroups = (
    isAdmin: boolean,
    t: (key: string) => string,
): NavGroup[] => {
    const groups: NavGroup[] = [
        {
            title: 'Ganadería',
            icon: CowIcon,
            items: [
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
            ],
        },
        {
            title: 'Inventarios',
            icon: Package,
            items: [
                {
                    title: t('nav.food_inventory') || 'Inventario de Alimento',
                    href: '/food-inventory',
                    icon: Package,
                },
                {
                    title:
                        t('nav.medicine_inventory') ||
                        'Inventario de Medicinas',
                    href: '/medicine-inventory',
                    icon: Pill,
                },
            ],
        },
        {
            title: 'Análisis',
            icon: BarChart3,
            items: [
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
                {
                    title: t('nav.calendar') || 'Calendario',
                    href: '/calendar',
                    icon: Calendar,
                },
                {
                    title: t('nav.genealogy') || 'Genealogía',
                    href: '/genealogy',
                    icon: TreePine,
                },
            ],
        },
    ];

    if (isAdmin) {
        groups.push({
            title: 'Administración',
            icon: Settings,
            items: [
                {
                    title: t('nav.user_management'),
                    href: '/users',
                    icon: Users,
                },
                {
                    title: t('nav.deleted_records'),
                    href: '/deleted-records',
                    icon: AlertTriangle,
                },
            ],
        });
    }

    return groups;
};

export function AppSidebar() {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const isAdmin = auth.user?.role === 'admin';
    const navGroups = getNavGroups(isAdmin, t);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="group-data-[collapsible=icon]:h-12! group-data-[collapsible=icon]:w-12! group-data-[collapsible=icon]:justify-center"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={navGroups} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
