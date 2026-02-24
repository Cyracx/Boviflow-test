import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { edit as editAccessibility } from '@/routes/accessibility';
import AccessibilityTabs from '@/components/accessibility-tabs';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Accessibility settings',
        href: editAccessibility().url,
    },
];

export default function Accessibility() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Accessibility settings" />

            <h1 className="sr-only">Accessibility Settings</h1>

            <SettingsLayout>
                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Accessibility settings"
                        description="Update your account's accessibility settings"
                    />
                    <AccessibilityTabs />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
