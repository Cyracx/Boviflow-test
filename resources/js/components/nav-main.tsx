import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavGroup } from '@/types';

export function NavMain({ groups = [] }: { groups: NavGroup[] }) {
    const { isCurrentUrl } = useCurrentUrl();
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
        new Set(groups.map((g) => g.title)),
    );

    const toggleGroup = (groupTitle: string) => {
        const newExpanded = new Set(expandedGroups);
        if (newExpanded.has(groupTitle)) {
            newExpanded.delete(groupTitle);
        } else {
            newExpanded.add(groupTitle);
        }
        setExpandedGroups(newExpanded);
    };

    return (
        <>
            {groups.map((group) => (
                <SidebarGroup key={group.title} className="px-2 py-0">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                onClick={() => toggleGroup(group.title)}
                                className="group-data-[collapsible=icon]:h-12! group-data-[collapsible=icon]:w-12! group-data-[collapsible=icon]:justify-center"
                            >
                                {group.icon && (
                                    <group.icon className="h-5 w-5 shrink-0" />
                                )}
                                <span className="group-data-[collapsible=icon]:hidden">
                                    {group.title}
                                </span>
                                <ChevronRight
                                    className={`ml-auto h-4 w-4 shrink-0 transition-transform group-data-[collapsible=icon]:hidden ${
                                        expandedGroups.has(group.title)
                                            ? 'rotate-90'
                                            : ''
                                    }`}
                                />
                            </SidebarMenuButton>
                            {expandedGroups.has(group.title) && (
                                <SidebarMenuSub>
                                    {group.items.map((item) => (
                                        <SidebarMenuSubItem
                                            key={item.title}
                                            className="group-data-[collapsible=icon]:hidden"
                                        >
                                            <SidebarMenuSubButton
                                                asChild
                                                isActive={isCurrentUrl(
                                                    item.href,
                                                )}
                                            >
                                                <Link href={item.href} prefetch>
                                                    {item.icon && (
                                                        <item.icon className="h-4 w-4 shrink-0" />
                                                    )}
                                                    <span>{item.title}</span>
                                                </Link>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    ))}
                                </SidebarMenuSub>
                            )}
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}
