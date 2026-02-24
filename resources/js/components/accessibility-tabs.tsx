import type { HTMLAttributes } from 'react';
import { useState } from 'react';

import { Monitor, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { router } from '@inertiajs/react';

import { useAppearance } from '@/hooks/use-appearance';
import { useAuth } from '@/hooks/use-auth';
import { useTranslation } from '@/hooks/use-translation';
import type { Appearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export default function AccessibilityTabs({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();
    const { user } = useAuth();
    const { t } = useTranslation();
    const [locale, setLocale] = useState<string>(user?.locale || 'en');
    const [isSaving, setIsSaving] = useState(false);

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: t('theme.light') },
        { value: 'dark', icon: Moon, label: t('theme.dark') },
        { value: 'system', icon: Monitor, label: t('theme.system') },
    ];

    const handleLanguageChange = async (newLocale: string) => {
        setIsSaving(true);
        setLocale(newLocale);
        
        router.post(
            '/settings/language',
            { locale: newLocale },
            {
                onSuccess: () => {
                    // Hard reload with cache busting to ensure fresh translations
                    window.location.href = window.location.href.split('?')[0] + '?t=' + Date.now();
                },
                onError: () => {
                    setIsSaving(false);
                    setLocale(user?.locale || 'en');
                },
            }
        );
    };

    return (
        <div className="space-y-6">
            {/* Theme Settings */}
            <div>
                <h3 className="text-sm font-medium mb-3">{t('accessibility.theme')}</h3>
                <div
                    className={cn(
                        'inline-flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800',
                        className,
                    )}
                    {...props}
                >
                    {tabs.map(({ value, icon: Icon, label }) => (
                        <button
                            key={value}
                            onClick={() => updateAppearance(value)}
                            className={cn(
                                'flex items-center rounded-md px-3.5 py-1.5 transition-colors',
                                appearance === value
                                    ? 'bg-white shadow-xs dark:bg-neutral-700 dark:text-neutral-100'
                                    : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-700/60',
                            )}
                        >
                            <Icon className="-ml-1 h-4 w-4" />
                            <span className="ml-1.5 text-sm">{label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Language Settings */}
            <div className="rounded-lg border border-border p-6">
                <h3 className="text-sm font-medium mb-3">{t('accessibility.language_label')}</h3>
                <p className="text-xs text-muted-foreground mb-4">
                    {t('accessibility.language_description')}
                </p>
                <div className="flex items-center gap-4">
                    <Select value={locale} onValueChange={handleLanguageChange} disabled={isSaving}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="en">{t('language.english')}</SelectItem>
                            <SelectItem value="es">{t('language.spanish')}</SelectItem>
                        </SelectContent>
                    </Select>
                    {isSaving && <span className="text-xs text-muted-foreground">{t('common.loading')}</span>}
                </div>
            </div>
        </div>
    );
}
