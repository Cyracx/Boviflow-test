import { useEffect, useState } from 'react';

export function useTheme() {
    const [isDark, setIsDark] = useState(() => {
        if (typeof document === 'undefined') return false;
        return document.documentElement.classList.contains('dark');
    });

    useEffect(() => {
        // Detectar tema inicial desde la clase del documento (Tailwind)
        setIsDark(document.documentElement.classList.contains('dark'));

        // Observar cambios en la clase del elemento raíz
        const observer = new MutationObserver(() => {
            setIsDark(document.documentElement.classList.contains('dark'));
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });

        return () => observer.disconnect();
    }, []);

    return {
        isDark,
        colors: {
            background: isDark ? '#1a1a1a' : '#ffffff',
            text: isDark ? '#e5e7eb' : '#374151',
            gridLines: isDark ? '#3f3f3f' : '#e5e7eb',
            legend: isDark ? '#e5e7eb' : '#374151',
            tooltipBg: isDark ? '#1a1a1a' : '#ffffff',
            tooltipText: isDark ? '#e5e7eb' : '#374151',
        },
    };
}
