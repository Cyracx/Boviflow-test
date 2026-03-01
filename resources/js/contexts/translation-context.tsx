import React, { createContext, useContext } from 'react';

type TranslationMap = {
    [key: string]: string | Record<string, string | number>;
};

interface TranslationContextType {
    t: (key: string, params?: Record<string, string | number>, defaultValue?: string) => string;
    locale: string;
    translations: TranslationMap;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export function TranslationProvider({
    children,
    initialTranslations = {},
    initialLocale = 'en',
}: {
    children: React.ReactNode;
    initialTranslations?: TranslationMap;
    initialLocale?: string;
}) {
    const translations = initialTranslations;
    const locale = initialLocale;

    const t = (key: string, params?: Record<string, string | number>, defaultValue?: string): string => {
        const keys = key.split('.');
        let value: TranslationMap | string | number = translations;

        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return defaultValue || key;
            }
        }

        let result = typeof value === 'string' ? value : (defaultValue || key);

        // Replace {{variable}} with values from params
        if (params && typeof result === 'string') {
            Object.keys(params).forEach((paramKey) => {
                const paramValue = params[paramKey];
                result = result.replace(
                    new RegExp(`{{${paramKey}}}`, 'g'),
                    String(paramValue)
                );
            });
        }

        return result;
    };

    return (
        <TranslationContext.Provider value={{ t, locale, translations }}>
            {children}
        </TranslationContext.Provider>
    );
}

export function useTranslation() {
    const context = useContext(TranslationContext);
    if (!context) {
        throw new Error('useTranslation debe ser usado dentro de TranslationProvider');
    }
    return context;
}
