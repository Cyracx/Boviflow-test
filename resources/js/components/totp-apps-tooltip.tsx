import { useTranslation } from '@/hooks/use-translation';

type TotpApp = {
    name: string;
    playUrl: string;
    appStoreUrl: string;
};

const TOTP_APPS: TotpApp[] = [
    {
        name: 'Google Authenticator',
        playUrl:
            'https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2',
        appStoreUrl:
            'https://apps.apple.com/app/google-authenticator/id388497605',
    },
    {
        name: 'Microsoft Authenticator',
        playUrl:
            'https://play.google.com/store/apps/details?id=com.azure.authenticator',
        appStoreUrl:
            'https://apps.apple.com/app/microsoft-authenticator/id983156458',
    },
    {
        name: 'Authy',
        playUrl:
            'https://play.google.com/store/apps/details?id=com.authy.authy',
        appStoreUrl: 'https://apps.apple.com/app/twilio-authy/id494168017',
    },
];

export default function TotpAppsTooltip() {
    const { t } = useTranslation();

    return (
        <div className="group relative inline-block">
            <button
                type="button"
                aria-label={t('settings.totp_apps_tooltip_title')}
                className="relative rounded-full text-muted-foreground transition-colors duration-200 hover:text-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none"
            >
                <svg
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    fill="none"
                    className="h-4 w-4"
                >
                    <path
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    />
                </svg>
            </button>

            <div className="invisible absolute bottom-full left-[9rem] z-50 w-72 -translate-x-1/2 translate-y-2 transform opacity-0 transition-all duration-300 ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 sm:left-[12rem] sm:w-80">
                <div className="relative rounded-xl border border-border bg-popover p-4 shadow-lg">
                    {/* Header */}
                    <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted sm:h-8 sm:w-8">
                            <svg
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="h-3.5 w-3.5 text-muted-foreground sm:h-4 sm:w-4"
                            >
                                <path
                                    clipRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                    fillRule="evenodd"
                                />
                            </svg>
                        </div>
                        <h3 className="text-sm font-semibold text-popover-foreground">
                            {t('settings.totp_apps_tooltip_title')}
                        </h3>
                    </div>

                    {/* App list */}
                    <div className="space-y-2">
                        {TOTP_APPS.map((app) => (
                            <div
                                key={app.name}
                                className="flex items-center justify-between gap-3"
                            >
                                <span className="truncate text-xs text-muted-foreground">
                                    {app.name}
                                </span>
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <a
                                        href={app.playUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded bg-muted px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent"
                                    >
                                        {t('settings.totp_google_play')}
                                    </a>
                                    <a
                                        href={app.appStoreUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded bg-muted px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent"
                                    >
                                        {t('settings.totp_app_store')}
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Arrow */}
                    <div className="absolute -bottom-1.5 left-0 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b border-border bg-popover sm:h-3 sm:w-3" />
                </div>
            </div>
        </div>
    );
}
