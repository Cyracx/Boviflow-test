import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full overflow-hidden lg:flex">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover"
                >
                    <source
                        src="/video/login-background.mp4"
                        type="video/mp4"
                    />
                </video>
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative z-20 flex flex-col p-10 text-white">
                    <Link
                        href="/login"
                        className="flex items-center text-2xl font-bold tracking-tight"
                    >
                        <AppLogoIcon className="mr-3 size-12 fill-current text-white" />
                        {name}
                    </Link>
                    <div className="mt-auto space-y-4">
                        <blockquote className="space-y-2">
                            <p className="text-lg font-semibold text-white/95">
                                Manage your livestock intelligently and efficiently.
                            </p>
                            <p className="text-sm text-white/75">
                                Control Ganadero helps you maintain detailed records of health, nutrition, and reproduction for your herd.
                            </p>
                        </blockquote>
                    </div>
                </div>
            </div>
            <div className="w-full lg:p-8 bg-background">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-96">
                    <Link
                        href="/login"
                        className="relative z-20 flex items-center justify-center lg:hidden"
                    >
                        <AppLogoIcon className="h-16 fill-current text-primary sm:h-20" />
                    </Link>
                    <div className="flex flex-col items-start gap-3 text-left">
                        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
                        <p className="text-sm text-balance text-muted-foreground leading-relaxed">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
