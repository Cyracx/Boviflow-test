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
    Network,
    Package,
    Pill,
    BarChart3,
    Settings,
    AlertTriangle,
    Fence,
    Trash2,
} from 'lucide-react';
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

function CowIcon({ className }: { className?: string }) {
    return (
        <img
            src="/images/cow.svg"
            alt=""
            className={`${className} object-contain dark:invert`}
        />
    );
}

type FarmRole = 'owner' | 'veterinarian' | 'worker' | 'super_admin' | null;

const getNavGroups = (
    farmRole: FarmRole,
    t: (key: string) => string,
): NavGroup[] => {
    const isOwner = farmRole === 'owner' || farmRole === 'super_admin';
    const isVet = farmRole === 'veterinarian';
    const isWorker = farmRole === 'worker';

    const ganaderia: NavGroup = {
        title: t('nav.group_livestock'),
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
            ...(isOwner || isVet
                ? [
                      {
                          title: t('nav.health_records'),
                          href: '/health-records',
                          icon: Heart,
                      },
                  ]
                : []),
            ...(isOwner || isVet || isWorker
                ? [
                      {
                          title: t('nav.feed_tracking'),
                          href: '/feed-records',
                          icon: Apple,
                      },
                  ]
                : []),
            ...(isOwner || isVet
                ? [
                      {
                          title: t('nav.reproductive_control'),
                          href: '/reproductive-control',
                          icon: Baby,
                      },
                  ]
                : []),
        ],
    };

    const inventarios: NavGroup = {
        title: t('nav.inventory'),
        icon: Package,
        items: [
            {
                title: t('nav.food_inventory') || 'Inventario de Alimento',
                href: '/food-inventory',
                icon: Package,
            },
            {
                title: t('nav.medicine_inventory') || 'Inventario de Medicinas',
                href: '/medicine-inventory',
                icon: Pill,
            },
        ],
    };

    const analisis: NavGroup = {
        title: t('nav.group_analytics'),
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
            ...(isOwner || isVet
                ? [
                      {
                          title: t('nav.calendar') || 'Calendario',
                          href: '/calendar',
                          icon: Calendar,
                      },
                  ]
                : []),
            ...(isOwner
                ? [
                      {
                          title: t('nav.genealogy') || 'Genealogía',
                          href: '/genealogy',
                          icon: Network,
                      },
                  ]
                : []),
        ],
    };

    const groups: NavGroup[] = [ganaderia];

    if (isOwner || isVet) {
        groups.push(inventarios);
    }

    groups.push(analisis);

    // Sección de Gestión: solo visible para el admin (owner) de la granja
    if (isOwner) {
        groups.push({
            title: t('nav.administration'),
            icon: Settings,
            items: [
                {
                    title: t('nav.manage_users'),
                    href: '/users',
                    icon: Users,
                },
                {
                    title: t('nav.corrals'),
                    href: '/corrals',
                    icon: Fence,
                },
                {
                    title: t('nav.deleted_records'),
                    href: '/deleted-records',
                    icon: Trash2,
                },
            ],
        });
    }

    return groups;
};

export function AppSidebar() {
    const props = usePage().props as Record<string, unknown>;
    const auth = props.auth as { user: { is_super_admin?: boolean } };
    const farmRole = props.farmRole as FarmRole;
    const { t } = useTranslation();
    const role: FarmRole =
        auth.user?.is_super_admin && !farmRole ? 'super_admin' : farmRole;
    const navGroups = getNavGroups(role, t);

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
