import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

export type IconComponent =
    | LucideIcon
    | React.ComponentType<{ className?: string }>;

export type BreadcrumbItem = {
    title: string;
    href: string;
};

export type NavItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: IconComponent | null;
    isActive?: boolean;
};

export type NavGroup = {
    title: string;
    icon?: IconComponent;
    items: NavItem[];
};
