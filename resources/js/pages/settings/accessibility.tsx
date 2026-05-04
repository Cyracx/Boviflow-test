import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { useTranslation } from '@/hooks/use-translation';
import type { BreadcrumbItem } from '@/types';
import { edit as editAccessibility } from '@/routes/accessibility';
import AccessibilityTabs from '@/components/accessibility-tabs';

export default function Accessibility() {
    const { t } = useTranslation();

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('settings.accessibility_title'),
            href: editAccessibility().url,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('settings.accessibility_title')} />

            <h1 className="sr-only">{t('settings.accessibility_title')}</h1>

            <SettingsLayout>
                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title={t('settings.accessibility_title')}
                        description={t('settings.accessibility_description')}
                    />
                    <AccessibilityTabs />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
