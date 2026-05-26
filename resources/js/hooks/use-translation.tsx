import { useMemo } from 'react';
import { useTranslation as useTranslationContext } from '@/contexts/translation-context';

export function useTranslation() {
    const context = useTranslationContext();

    return useMemo(() => ({
        ...context,
        t: (key: string, params?: Record<string, string | number> | string, defaultValue?: string): string => {



            if (typeof params === 'string') {

                return context.t(key, undefined, params);
            }

            return context.t(key, params, defaultValue);
        },
    }), [context]);
}

