import { useMemo } from 'react';
import { useTranslation as useTranslationContext } from '@/contexts/translation-context';

export function useTranslation() {
    const context = useTranslationContext();
    
    return useMemo(() => ({
        ...context,
        t: (key: string, params?: Record<string, string | number> | string, defaultValue?: string): string => {
            // Support both old and new signatures
            // Old: t(key, defaultValue)
            // New: t(key, params, defaultValue)
            if (typeof params === 'string') {
                // Old signature: params is actually defaultValue
                return context.t(key, undefined, params);
            }
            // New signature
            return context.t(key, params, defaultValue);
        },
    }), [context]);
}

