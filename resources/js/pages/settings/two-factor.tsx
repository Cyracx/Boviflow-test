import { Form, Head } from '@inertiajs/react';
import { ShieldBan, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import TotpAppsTooltip from '@/components/totp-apps-tooltip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { disable, enable, show } from '@/routes/two-factor';

type Props = {
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function TwoFactor({
    requiresConfirmation = false,
    twoFactorEnabled = false,
}: Props) {
    const { t } = useTranslation();
    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    const [processing, setProcessing] = useState<boolean>(false);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('settings.two_factor_auth'),
            href: show.url(),
        },
    ];

    const doEnableTwoFactor = async () => {
        setProcessing(true);
        try {
            const xsrfToken = document.cookie
                .split('; ')
                .find((row) => row.startsWith('XSRF-TOKEN='))
                ?.split('=')[1];
            const csrfToken = xsrfToken ? decodeURIComponent(xsrfToken) : '';

            const response = await fetch(enable.url(), {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': csrfToken,
                },
                credentials: 'include',
                redirect: 'manual',
            });

            if (response.ok) {
                // 2FA enabled — load QR and show setup modal
                await fetchSetupData();
                setShowSetupModal(true);
            }
            // opaqueredirect (status 0) shouldn't occur with Accept: application/json
        } catch (error) {
            console.error('Error enabling 2FA:', error);
        } finally {
            setProcessing(false);
        }
    };

    const handleEnableClick = () => {
        // Password is already confirmed by the page-level `password.confirm` middleware.
        // If the session expired, doEnableTwoFactor handles the 423 response.
        doEnableTwoFactor();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('settings.two_factor_auth')} />

            <h1 className="sr-only">{t('settings.two_factor_auth')}</h1>

            <SettingsLayout>
                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title={t('settings.two_factor_auth')}
                        description={t('settings.two_factor_manage')}
                    />
                    {twoFactorEnabled ? (
                        <div className="flex flex-col items-start justify-start space-y-4">
                            <Badge variant="default">
                                {t('settings.enabled')}
                            </Badge>
                            <p className="text-muted-foreground">
                                {t('settings.with_2fa')}
                            </p>
                            <TotpAppsTooltip />

                            <TwoFactorRecoveryCodes
                                recoveryCodesList={recoveryCodesList}
                                fetchRecoveryCodes={fetchRecoveryCodes}
                                errors={errors}
                            />

                            <div className="relative inline">
                                <Form {...disable.form()}>
                                    {({ processing }) => (
                                        <Button
                                            variant="destructive"
                                            type="submit"
                                            disabled={processing}
                                        >
                                            <ShieldBan />{' '}
                                            {t('settings.disable_2fa')}
                                        </Button>
                                    )}
                                </Form>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-start justify-start space-y-4">
                            <Badge variant="destructive">
                                {t('settings.disabled')}
                            </Badge>
                            <p className="text-muted-foreground">
                                {t('settings.when_2fa')}
                            </p>
                            <TotpAppsTooltip />

                            <div>
                                {hasSetupData ? (
                                    <Button
                                        onClick={() => setShowSetupModal(true)}
                                    >
                                        <ShieldCheck />
                                        {t('settings.continue_setup')}
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={handleEnableClick}
                                        disabled={processing}
                                    >
                                        <ShieldCheck />
                                        {t('settings.enable_2fa')}
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                    <TwoFactorSetupModal
                        isOpen={showSetupModal}
                        onClose={() => setShowSetupModal(false)}
                        requiresConfirmation={requiresConfirmation}
                        twoFactorEnabled={twoFactorEnabled}
                        qrCodeSvg={qrCodeSvg}
                        manualSetupKey={manualSetupKey}
                        clearSetupData={clearSetupData}
                        fetchSetupData={fetchSetupData}
                        errors={errors}
                    />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
