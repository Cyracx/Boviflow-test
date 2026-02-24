import { useMemo } from 'react';
import { useTranslation as useTranslationContext } from '@/contexts/translation-context';

export function useTranslation() {
    return useTranslationContext();
}
